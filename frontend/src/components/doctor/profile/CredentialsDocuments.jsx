//---------------------Imports----------------//

import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import apiClient from "../../../services/api/client";
import { authStore } from "../../../services/store/authStore";
import DocumentAccordion from "./DocumentAccordion";
import UploadModal from "../../modal/UploadModal";
import SaveButton from "./SaveButton";

//---------------------Credential Sections----------------//

const credentialSections = [
  { id: "medicalLicense", title: "Medical License" },
  { id: "specialtyCertifications", title: "Specialty Certifications" },
  { id: "governmentId", title: "Government ID (Optional)" },
  { id: "renewalDocuments", title: "Renewal Documents" },
];

const formatFileSize = (bytes) => {
  if (!Number.isFinite(Number(bytes))) return "";
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
};

const getErrorMessage = (error, fallback) =>
  error?.response?.data?.message || error?.message || fallback;

const uploadDocumentRequest = async ({ documentType, file }) => {
  const formData = new FormData();
  formData.append("file", file);

  const token = authStore.getToken();
  const baseURL = (apiClient.defaults.baseURL || "").replace(/\/$/, "");
  const response = await fetch(
    `${baseURL}/api/doctor/profile/documents/${encodeURIComponent(documentType)}`,
    {
      method: "POST",
      headers: token ? { Authorization: `Bearer ${token}` } : {},
      body: formData,
    }
  );
  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    const error = new Error(data.message || "Could not upload the document.");
    error.response = { data, status: response.status };
    throw error;
  }

  return data;
};

//---------------------Credentials & Documents----------------//

const CredentialsDocuments = () => {
  const queryClient = useQueryClient();
  const [activeDocument, setActiveDocument] = useState(null);
  const [notice, setNotice] = useState("");
  const [actionError, setActionError] = useState("");
  const [pendingDocuments, setPendingDocuments] = useState([]);
  const [isSavingPending, setIsSavingPending] = useState(false);
  const [saveProgress, setSaveProgress] = useState("");

  const documentsQuery = useQuery({
    queryKey: ["doctor", "profile-documents", authStore.getSession()?.user?.id],
    queryFn: async () => {
      const response = await apiClient.get("/api/doctor/profile/documents");
      return response.data.data || [];
    },
  });

  const deleteDocument = useMutation({
    mutationFn: async (documentId) => {
      await apiClient.delete(
        `/api/doctor/profile/documents/${encodeURIComponent(documentId)}`
      );
      return documentId;
    },
    onSuccess: async () => {
      await queryClient.invalidateQueries({
        queryKey: ["doctor", "profile-documents"],
      });
      setNotice("Document deleted.");
      setActionError("");
    },
    onError: (error) => {
      setNotice("");
      setActionError(
        getErrorMessage(error, "Could not delete the document.")
      );
    },
  });

  const handleDownload = async (document) => {
    setNotice("");
    setActionError("");

    try {
      const response = await apiClient.get(
        `/api/doctor/profile/documents/${encodeURIComponent(document.id)}/download`,
        { responseType: "blob" }
      );

      const objectUrl = URL.createObjectURL(response.data);
      const link = window.document.createElement("a");
      link.href = objectUrl;
      link.download = document.originalName || "doctor-document";
      window.document.body.appendChild(link);
      link.click();
      link.remove();
      window.setTimeout(() => URL.revokeObjectURL(objectUrl), 1000);
    } catch (error) {
      setActionError(
        getErrorMessage(error, "Could not download the document.")
      );
    }
  };

  const handleDelete = (document) => {
    const confirmed = window.confirm(
      `Delete "${document.originalName}"? This cannot be undone.`
    );

    if (confirmed) {
      setNotice("");
      setActionError("");
      deleteDocument.mutate(document.id);
    }
  };

  const handleQueueDocument = (file) => {
    const localId =
      window.crypto?.randomUUID?.() ||
      `${Date.now()}-${Math.random().toString(36).slice(2)}`;

    setPendingDocuments((current) => [
      ...current,
      {
        localId,
        documentType: activeDocument.id,
        title: activeDocument.title,
        file,
      },
    ]);
    setActiveDocument(null);
    setActionError("");
    setNotice(`${file.name} is ready. Click Save to upload it.`);
  };

  const handleSavePending = async () => {
    if (isSavingPending) return;

    if (pendingDocuments.length === 0) {
      setActionError("Choose a document first, then click Save.");
      setNotice("");
      return;
    }

    const queuedDocuments = [...pendingDocuments];
    let savedCount = 0;
    setIsSavingPending(true);
    setActionError("");
    setNotice("");

    try {
      for (let index = 0; index < queuedDocuments.length; index += 1) {
        const pending = queuedDocuments[index];
        setSaveProgress(`Saving ${index + 1} of ${queuedDocuments.length}…`);

        try {
          await uploadDocumentRequest(pending);
          savedCount += 1;
          setPendingDocuments((current) =>
            current.filter((item) => item.localId !== pending.localId)
          );
        } catch (error) {
          if (savedCount > 0) {
            await queryClient.invalidateQueries({
              queryKey: ["doctor", "profile-documents"],
            });
          }
          throw error;
        }
      }

      await queryClient.invalidateQueries({
        queryKey: ["doctor", "profile-documents"],
      });
      setNotice(
        savedCount === 1
          ? "Document saved and sent for review."
          : `${savedCount} documents saved and sent for review.`
      );
    } catch (error) {
      setActionError(
        getErrorMessage(error, "Could not save the document. Please try again.")
      );
    } finally {
      setIsSavingPending(false);
      setSaveProgress("");
    }
  };

  const documents = documentsQuery.data || [];

  return (
    <section className="rounded-2xl bg-himalayan-white p-4 640:px-6 640:pb-6 640:pt-4 1024:px-8 1024:pb-8 1024:pt-0">
      <h2 className="flex min-h-[58px] items-center border-b border-ground-truth font-poppins text-base font-semibold leading-6 text-black 640:min-h-[74px] 640:text-lg 640:leading-[27px]">
        Credentials &amp; Documents
      </h2>

      <div className="mt-8 flex flex-col gap-8">
        {notice && (
          <p
            role="status"
            className="rounded-lg border border-green-200 bg-green-50 px-4 py-3 font-lato text-sm text-green-800"
          >
            {notice}
          </p>
        )}

        {actionError && (
          <p
            role="alert"
            className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 font-lato text-sm text-red-700"
          >
            {actionError}
          </p>
        )}

        {documentsQuery.isError && (
          <div
            role="alert"
            className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 font-lato text-sm text-red-700"
          >
            Could not load your documents.{" "}
            <button
              type="button"
              onClick={() => documentsQuery.refetch()}
              className="underline"
            >
              Try again
            </button>
          </div>
        )}

        {credentialSections.map((section) => {
          const sectionDocuments = documents.filter(
            (document) => document.documentType === section.id
          );

          return (
            <div key={section.id} className="flex flex-col gap-3">
              <DocumentAccordion
                title={section.title}
                onUpload={() => {
                  setNotice("");
                  setActionError("");
                  setActiveDocument(section);
                }}
              />

              {documentsQuery.isLoading && (
                <p role="status" className="px-2 font-lato text-sm text-gray-600">
                  Loading documents…
                </p>
              )}

              {sectionDocuments.map((document) => (
                <div
                  key={document.id}
                  className="w-full min-w-0 max-w-[1385px] flex flex-col gap-3 rounded-lg border border-american-glory bg-white p-4 640:flex-row 640:items-center 640:justify-between"
                >
                  <div className="min-w-0">
                    <p className="break-all font-lato text-sm font-medium text-black">
                      {document.originalName}
                    </p>
                    <p className="mt-1 font-lato text-xs text-gray-600">
                      {document.verificationStatus || "Uploaded"}
                      {document.sizeBytes
                        ? ` · ${formatFileSize(document.sizeBytes)}`
                        : ""}
                    </p>
                  </div>

                  <div className="flex shrink-0 gap-3">
                    <button
                      type="button"
                      onClick={() => handleDownload(document)}
                      className="font-lato text-sm text-biloxi-blue underline"
                    >
                      Download
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDelete(document)}
                      disabled={deleteDocument.isPending}
                      className="font-lato text-sm text-red-600 underline disabled:opacity-50"
                    >
                      {deleteDocument.isPending &&
                      deleteDocument.variables === document.id
                        ? "Deleting…"
                        : "Delete"}
                    </button>
                  </div>
                </div>
              ))}

              {pendingDocuments
                .filter((document) => document.documentType === section.id)
                .map((pending) => (
                  <div
                    key={pending.localId}
                    className="w-full min-w-0 max-w-[1385px] flex flex-col gap-3 rounded-lg border border-dashed border-biloxi-blue bg-white p-4 640:flex-row 640:items-center 640:justify-between"
                  >
                    <div className="min-w-0">
                      <p className="break-all font-lato text-sm font-medium text-black">
                        {pending.file.name}
                      </p>
                      <p className="mt-1 font-lato text-xs text-gray-600">
                        Waiting to save · {formatFileSize(pending.file.size)}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        setPendingDocuments((current) =>
                          current.filter((item) => item.localId !== pending.localId)
                        )
                      }
                      disabled={isSavingPending}
                      className="shrink-0 font-lato text-sm text-red-600 underline disabled:opacity-50"
                    >
                      Remove
                    </button>
                  </div>
                ))}
            </div>
          );
        })}

        <SaveButton
          label={isSavingPending ? saveProgress || "Saving…" : "Save"}
          disabled={isSavingPending}
          onClick={handleSavePending}
          variant="credentials-profile"
          type="button"
        />
      </div>

      {activeDocument && (
        <UploadModal
          title={`Upload ${activeDocument.title.replace(" (Optional)", "")}`}
          acceptedTypes=".jpg, .jpeg, .png, .pdf"
          onUpload={handleQueueDocument}
          onClose={() => {
            setActiveDocument(null);
          }}
        />
      )}
    </section>
  );
};

export default CredentialsDocuments;
