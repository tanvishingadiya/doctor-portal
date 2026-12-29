//---------------------Imports----------------//

import { useRef, useState } from "react";
import profileUploadCloudIcon from "../../assets/icons/doctor/profile_upload_cloud.svg";

//---------------------Upload Modal----------------//

const MAX_FILE_SIZE = 5 * 1024 * 1024;

const UploadModal = ({
  title,
  acceptedTypes,
  isUploading = false,
  errorMessage = "",
  onUpload,
  onClose,
}) => {
  const fileInputRef = useRef(null);
  const [selectedFile, setSelectedFile] = useState(null);
  const [validationError, setValidationError] = useState("");

  const acceptedExtensions = acceptedTypes
    .split(",")
    .map((extension) => extension.trim().toLowerCase())
    .filter(Boolean);

  const chooseFile = (file) => {
    setValidationError("");

    if (!file) return;

    const lowerName = file.name.toLowerCase();
    const extensionIsAllowed = acceptedExtensions.some((extension) =>
      lowerName.endsWith(extension)
    );

    if (!extensionIsAllowed) {
      setSelectedFile(null);
      setValidationError(`Choose a file with one of these types: ${acceptedTypes}`);
      return;
    }

    if (file.size > MAX_FILE_SIZE) {
      setSelectedFile(null);
      setValidationError("File size must be 5 MB or less.");
      return;
    }

    setSelectedFile(file);
  };

  const handleDrop = (event) => {
    event.preventDefault();
    if (isUploading) return;
    chooseFile(event.dataTransfer.files?.[0]);
  };

  const handleUpload = async () => {
    if (!selectedFile || isUploading) return;
    await onUpload(selectedFile);
  };

  return (
    <div
      className="fixed inset-0 z-[9999] flex items-center justify-center overflow-y-auto bg-black/25 p-3 640:p-5"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget && !isUploading) {
          onClose();
        }
      }}
    >
      <section
        role="dialog"
        aria-modal="true"
        aria-labelledby="upload-modal-title"
        className="my-auto flex w-[94%] max-w-[792px] flex-col rounded-xl bg-white p-4 shadow-xl 640:w-[82%] 640:p-[28px_24px] 640:[height:492px] 1536:w-[792px]"
      >
        <div className="flex min-h-[30px] items-center justify-between gap-4">
          <h2
            id="upload-modal-title"
            className="font-poppins text-xl font-medium leading-[30px] text-(--color-lacquered-liquorice)"
          >
            {title}
          </h2>

          <button
            type="button"
            onClick={onClose}
            disabled={isUploading}
            aria-label="Close upload dialog"
            className="rounded px-2 py-1 text-gray-600 hover:bg-gray-100 disabled:opacity-50"
          >
            ×
          </button>
        </div>

        <div
          className="mt-[10px] flex min-h-[180px] flex-1 flex-col items-center justify-center gap-4 rounded-[5px] border-[1.5px] border-dashed border-mischka bg-(--color-dr-white) p-5 text-center 640:min-h-0 640:p-5"
          onDragOver={(event) => event.preventDefault()}
          onDrop={handleDrop}
        >
          <img
            src={profileUploadCloudIcon}
            alt=""
            className="h-[26px] w-[40px]"
          />

          <p className="font-lato text-lg font-normal leading-[22px] text-(--color-ground-truth)">
            {acceptedTypes} · Maximum 5 MB
          </p>

          <p className="font-lato text-xl font-medium leading-6 text-tranquil-black">
            Drag &amp; drop a file or{" "}
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              disabled={isUploading}
              className="text-(--color-contemporary-blue) underline disabled:opacity-50"
            >
              Browse
            </button>
          </p>

          <input
            ref={fileInputRef}
            type="file"
            accept={acceptedTypes}
            className="sr-only"
            onChange={(event) => {
              chooseFile(event.target.files?.[0]);
              event.target.value = "";
            }}
          />

          {selectedFile && (
            <p className="max-w-full break-all font-lato text-sm text-gray-700">
              Selected: {selectedFile.name}
            </p>
          )}

          {(validationError || errorMessage) && (
            <p role="alert" className="font-lato text-sm text-red-600">
              {validationError || errorMessage}
            </p>
          )}
        </div>

        <button
          type="button"
          onClick={handleUpload}
          disabled={!selectedFile || isUploading}
          className="mt-3 flex h-[50px] w-full shrink-0 cursor-pointer items-center justify-center rounded-[10px] bg-biloxi-blue px-5 font-poppins text-xl font-medium leading-[30px] text-white transition-colors hover:bg-medium-persian-blue disabled:cursor-not-allowed disabled:opacity-60"
        >
          {isUploading ? "Uploading…" : "Upload"}
        </button>
      </section>
    </div>
  );
};

export default UploadModal;