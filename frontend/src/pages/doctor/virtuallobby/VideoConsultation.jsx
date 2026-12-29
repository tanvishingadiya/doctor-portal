import ConsultationPage from "../../../components/doctor/virtuallobby/ConsultationPage";
import VideoStage from "../../../components/doctor/virtuallobby/VideoStage";

const VideoConsultation = () => (
    <ConsultationPage type="video">{({ patient, endConsultation }) => <VideoStage patient={patient} onEnd={endConsultation} />}</ConsultationPage>
);

export default VideoConsultation;
