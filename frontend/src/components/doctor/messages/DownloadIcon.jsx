
import downloadIcon from "../../../assets/icons/patient/download_icon.svg";


//---------------------Download Icon----------------//

const DownloadIcon = (props) => {

  // Display the download icon .
  return (
    <img
      src={downloadIcon}
      alt=""
      className={props.className}
    />
  );
};

export default DownloadIcon;
