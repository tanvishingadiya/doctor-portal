
// -------------------------------------------------------- Imports -------------------------------------------------------- //
import { Link, useLocation, useNavigate } from "react-router-dom";

import AddMeasurement from "../../../components/patient/quickactions/AddMeasurement";
import UploadMedicalReport from "../../../components/patient/quickactions/UploadMedicalReport";

// -------------------------------------------------------- Quick Actions Component -------------------------------------------------------- //
const QuickActions = () => {
  // Use navigate to change pages and useLocation to get the current route.
  const navigate = useNavigate();
  const { pathname, state } = useLocation();

  // Check whether the current page is Upload Medical Report.
  const isUploadReport = pathname === "/patient/records/upload-report";

  // Go back to the previous page or Patient Records when Cancel is clicked.
  const handleCancel = () => {
    navigate(state?.from ?? "/patient/records");
  };

  return (
    <main className="w-full min-w-0 bg-white px-[14px] py-[20px] lg:px-[20px] lg:pt-[30px]">

      {/* Show the Add Reports button only on the Add Measurement page. */}
      {!isUploadReport && (
        <div className="mb-[30px] flex justify-end">
          <Link
            to="/patient/records/upload-report"
            state={{ from: "/patient/quick-actions" }}
            className="inline-flex min-h-[50px] shrink-0 items-center justify-center rounded-[14px] border border-bellflower-blue bg-white px-[13px] font-lato text-[18px] leading-[22px] font-normal whitespace-nowrap text-azul"
          >
            Add Reports
          </Link>
        </div>
      )}

      {/* Show Upload Medical Report or Add Measurement based on the current route. */}
      {isUploadReport ? (
        <UploadMedicalReport onCancel={handleCancel} />
      ) : (
        <AddMeasurement onCancel={handleCancel} />
      )}
    </main>
  );
};

export default QuickActions;
