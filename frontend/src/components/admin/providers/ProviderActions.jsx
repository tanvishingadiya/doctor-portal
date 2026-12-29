// -------------------------------------------------------- All imports ----------------------------------------------------//
import { useNavigate } from "react-router-dom";
import IconButton from "../common/IconButton";
import approveIcon from "../../../assets/icons/admin/provider_approve.svg";
import viewIcon from "../../../assets/icons/admin/provider_view.svg";
import editIcon from "../../../assets/icons/admin/provider_edit.svg";
import documentsIcon from "../../../assets/icons/admin/provider_documents.svg";
import rejectIcon from "../../../assets/icons/admin/provider_reject.svg";

const ProviderActions = ({ provider, onApprove, onEdit, onDocuments, onReject }) => {
    // -------------------------------------------------------- All Hooks ----------------------------------------------------//

    // Used by the view button to open the provider details page
    const navigate = useNavigate();

    return (
        // Figma: each icon is 21px x 21px and the gap between them is 13px. No tooltip and no gray hover
        <div className="flex items-center gap-3.25">
            <IconButton icon={approveIcon} label="Approve" size={21} showTitle={false} hoverClassName="" onClick={() => onApprove?.(provider)} />
            <IconButton icon={viewIcon} label="View profile" size={21} showTitle={false} hoverClassName="" onClick={() => navigate(`/admin/providers/${provider?.id}`)} />
            <IconButton icon={editIcon} label="Edit" size={21} showTitle={false} hoverClassName="" onClick={() => onEdit?.(provider)} />
            <IconButton icon={documentsIcon} label="Documents" size={21} showTitle={false} hoverClassName="" onClick={() => onDocuments?.(provider)} />
            <IconButton icon={rejectIcon} label="Reject" size={21} showTitle={false} hoverClassName="" onClick={() => onReject?.(provider)} />
        </div>
    );
};

export default ProviderActions;