/* Attachments tab */
import { useEffect, useState } from "react";
import AttachmentCard from "./AttachmentCard";
import {
  addAttachment,
  formatDisplayDate,
  getAttachments,
} from "../../../../services/patient/appointmentservice";

const AttachmentsTab = ({ appointmentId }) => {
  const [attachments, setAttachments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [fileName, setFileName] = useState("");
  const [kind, setKind] = useState("pdf");
  const [fileUrl, setFileUrl] = useState("");
  const [saving, setSaving] = useState(false);

  const loadAttachments = async () => {
    try {
      setLoading(true);
      const rows = await getAttachments(appointmentId);
      setAttachments(rows);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (appointmentId) loadAttachments();
  }, [appointmentId]);

  const handleAddAttachment = async (e) => {
    e.preventDefault();
    if (!fileName.trim() || !fileUrl.trim()) return;

    try {
      setSaving(true);
      await addAttachment(appointmentId, {
        file_name: fileName.trim(),
        kind,
        tag: kind === "image" ? "Imaging" : "PDF",
        file_url: fileUrl.trim(),
      });
      setFileName("");
      setFileUrl("");
      setShowForm(false);
      await loadAttachments();
    } finally {
      setSaving(false);
    }
  };

  return (
    <section className="flex min-w-0 flex-col gap-[17px] rounded-2xl bg-cloud-break px-[10px] py-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h3 className="font-poppins text-[20px] font-medium leading-[30px] text-noble-black">
          Attachments
        </h3>

        <button
          type="button"
          onClick={() => setShowForm((prev) => !prev)}
          className="cursor-pointer rounded-lg bg-biloxi-blue px-4 py-1.5 font-lato text-sm text-white hover:bg-medium-persian-blue"
        >
          {showForm ? "Close" : "+ Add Attachment"}
        </button>
      </div>

      {showForm && (
        <form
          onSubmit={handleAddAttachment}
          className="grid grid-cols-1 gap-3 rounded-[10px] border border-lilac-murmur bg-white p-4 sm:grid-cols-4"
        >
          <input
            type="text"
            required
            placeholder="File name (e.g. CBC_Report.pdf)"
            value={fileName}
            onChange={(e) => setFileName(e.target.value)}
            className="rounded-lg border border-orochimaru px-3 py-2 font-poppins text-sm outline-none"
          />
          <select
            value={kind}
            onChange={(e) => setKind(e.target.value)}
            className="rounded-lg border border-orochimaru px-3 py-2 font-poppins text-sm outline-none"
          >
            <option value="pdf">PDF</option>
            <option value="image">Image</option>
          </select>
          <input
            type="url"
            required
            placeholder="File URL (https://...)"
            value={fileUrl}
            onChange={(e) => setFileUrl(e.target.value)}
            className="rounded-lg border border-orochimaru px-3 py-2 font-poppins text-sm outline-none"
          />
          <button
            type="submit"
            disabled={saving}
            className="cursor-pointer rounded-lg bg-biloxi-blue px-4 py-2 font-lato text-sm text-white hover:bg-medium-persian-blue disabled:opacity-50"
          >
            {saving ? "Saving..." : "Save"}
          </button>
        </form>
      )}

      {loading ? (
        <div className="rounded-[10px] border border-lilac-murmur bg-white px-4 py-6 text-center font-poppins text-sm text-dim-grey">
          Loading attachments...
        </div>
      ) : attachments.length === 0 ? (
        <div className="rounded-[10px] border border-lilac-murmur bg-white px-4 py-6 text-center font-poppins text-sm text-dim-grey">
          No attachments uploaded yet.
        </div>
      ) : (
        <div className="grid min-w-0 grid-cols-1 gap-5 xl:grid-cols-2">
          {attachments.map((file) => (
            <AttachmentCard
              key={file.attachment_id}
              file={{
                id: file.attachment_id,
                name: file.file_name,
                kind: file.kind === "image" ? "image" : "pdf",
                tag: file.tag,
                uploadedOn: formatDisplayDate(file.uploaded_on),
                provider: file.provider_name,
                url: file.file_url,
              }}
            />
          ))}
        </div>
      )}
    </section>
  );
};

export default AttachmentsTab;
