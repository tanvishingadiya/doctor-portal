// -------------------------------------------------------- All imports ----------------------------------------------------//
import uploadIcon from "../../../assets/icons/admin/upload_icon.svg";

// Design only: choosing a file is not connected yet (as per ma'am)
const FileUpload = ({ label, required = false }) => {
    return (
        <div className="flex w-full flex-col gap-2.5">
            {/* ----------------------------------------------- Label ----------------------------------------------- */}

            <p className="font-poppins text-base text-black 768:text-lg 768:leading-[27px]">
                {label} {required && <span className="ml-1 text-red">*</span>}
            </p>

            {/* ----------------------------------------------- Upload Box ----------------------------------------------- */}

            <div className="flex w-full flex-col items-center justify-center gap-2 rounded-xl border border-dashed border-textGrey bg-white px-4 py-8 text-center">
                <img src={uploadIcon} alt="" aria-hidden="true" className="size-10 object-contain" />

                <p className="font-lato text-base text-textGrey 768:text-lg">
                    Click to upload or drag <br className="hidden 768:block" />
                    and drop PDF or Image <br className="hidden 768:block" />
                    (Max 5MB)
                </p>
            </div>
        </div>
    );
};

export default FileUpload;