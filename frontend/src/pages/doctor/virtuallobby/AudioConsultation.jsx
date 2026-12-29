import AudioStage from "../../../components/doctor/virtuallobby/AudioStage";
import ConsultationPage from "../../../components/doctor/virtuallobby/ConsultationPage";

const AudioConsultation = () => (
    <ConsultationPage type="audio">{({ patient, endConsultation }) => <AudioStage patient={patient} onEnd={endConsultation} />}</ConsultationPage>
);

export default AudioConsultation;
