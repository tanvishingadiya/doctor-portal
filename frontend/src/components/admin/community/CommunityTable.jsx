// -------------------------------------------------------- All Imports ---------------------------------------------------- //
import { communityTables, communityRows, communityActions } from "../../../data/admin/AdminCommunityData.js";
import eyeIcon from "../../../assets/icons/admin/eye_bros.svg";
import banIcon from "../../../assets/icons/admin/ban_orange_icon.svg";
import blockIcon from "../../../assets/icons/admin/reject_icon.svg";
import approveIcon from "../../../assets/icons/admin/approve_icon.svg";
import restrictedIcon from "../../../assets/icons/admin/remove_ban.svg";
import YellowWarningIcon from "../../../assets/icons/admin/yellow_warn.svg";

// -------------------------------------------------------- Lookup Maps & Helpers ---------------------------------------------------- //

// Maps action names to their imported SVG icons
const icons = {
  eye: eyeIcon,
  ban: banIcon,
  block: blockIcon,
  approve: approveIcon,
  restricted: restrictedIcon,
  yellowWarning: YellowWarningIcon,
};

// Maps each action icon to the popup it triggers 
const iconPopups = {
  approve: "approve",
  block: "suspend",
  ban: "remove",
  restricted: "remove",
  yellowWarning: "warn",
};

// Green text for active items, red for everything else
const statusColor = (status) => (status === "Active" ? "text-welsh-onion" : "text-whero-red");

// Picks Poppins for highlighted name/reason columns and Lato for standard cells
const getCellTypography = (tab, colKey) => {
  if (
    (tab === "reported" && colKey === "reason") ||
    (tab === "group" && colKey === "name") ||
    (tab === "blog" && colKey === "author")
  ) {
    return "font-poppins";
  }
  return "font-lato";
};

// -------------------------------------------------------- Row Actions ---------------------------------------------------- //

// Renders the action icons for a single row: eye opens the side panel, others open confirmation popups
const RowActions = ({ tab, row, onView, onOpenPopup }) => {
  // Pending blogs get their own approve/reject action set; other tabs use their default list
  const list = tab === "blog" && row.status === "Pending" ? communityActions.blogPending : communityActions[tab];

  return (
    <div className="flex items-center gap-[13px]">
      {list.map((name) => {
        // The red block icon on the group tab is disabled visually and functionally
        const isRedGroupBlock = tab === "group" && name === "block";

        return (
          <a
            key={name}
            href="#"
            onClick={(e) => {
              e.preventDefault();
              if (isRedGroupBlock) return;
              if (name === "eye") onView(row);
              else onOpenPopup(iconPopups[name]);
            }}
            className={`flex h-[24px] w-[24px] shrink-0 items-center justify-center ${isRedGroupBlock ? "cursor-not-allowed opacity-50" : "cursor-pointer transition-opacity hover:opacity-80"
              }`}
          >
            <img src={icons[name]} alt={name} className="h-full w-full object-contain" />
          </a>
        );
      })}
    </div>
  );
};

// -------------------------------------------------------- Main Table Component ---------------------------------------------------- //

const CommunityTable = ({ tab, onView, onOpenPopup }) => {
  // Fetch the column layout and row data for the active tab
  const table = communityTables[tab];
  const rows = communityRows[tab];

  // Shared header and cell spacing so all tabs stay visually consistent with Feed Moderations
  const headText = "text-[clamp(16px,2%,18px)] py-[18px]";
  const cellText = "text-[clamp(14px,2%,16px)] py-[24px]";

  return (
    <div className="rounded-[14px] bg-white py-[10px]">
      {/* Horizontal scroll wrapper so wide tables don't break smaller screens */}
      <div className="w-full overflow-x-auto">
        <div className={`w-[100%] ${table.minWidth}`}>
          {/* ----------------------------------------------- Table Header ----------------------------------------------- */}
          <div className="flex items-center border-b border-child-of-light px-[14px] py-[2px]">
            {table.columns.map((column) => (
              <p
                key={column.key}
                className={`${column.width} whitespace-nowrap px-[24px] font-poppins font-medium text-liberty-blue ${headText}`}
              >
                {column.title}
              </p>
            ))}
            <p
              className={`${table.actionsWidth} whitespace-nowrap px-[24px] text-center font-poppins font-medium text-liberty-blue ${headText}`}
            >
              Actions
            </p>
          </div>

          {/* ----------------------------------------------- Table Rows ----------------------------------------------- */}
          {rows.map((row) => (
            <div key={row.rowKey} className="flex items-center border-b border-child-of-light px-[14px] py-[2px]">
              {/* Data cells for each configured column */}
              {table.columns.map((column) => (
                <p
                  key={column.key}
                  className={`${column.width} whitespace-nowrap px-[24px] ${cellText} ${getCellTypography(
                    tab,
                    column.key
                  )} ${column.key === "status" ? statusColor(row.status) : "text-dim-grey"}`}
                >
                  {row[column.key]}
                </p>
              ))}
              {/* Action buttons cell at the end of the row */}
              <div className={`${table.actionsWidth} flex justify-center px-[24px]`}>
                <RowActions tab={tab} row={row} onView={onView} onOpenPopup={onOpenPopup} />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default CommunityTable;