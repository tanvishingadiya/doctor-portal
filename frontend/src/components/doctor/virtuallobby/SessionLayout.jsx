import BackLink from "../common/BackLink";
import PanelCard from "../common/PanelCard";
import SessionHeader from "./SessionHeader";
import SessionSidebar from "./SessionSidebar";
const LOBBY_PATH = "/doctor/virtuallobby";

const SessionLayout = ({ patient, children }) => (
    <div className="flex flex-col gap-2 640:gap-3">
        <BackLink to={LOBBY_PATH} />

        <div className="grid grid-cols-1 items-start gap-4 1280:grid-cols-2">
            <PanelCard variant="plain" aria-label="Consultation" className="p-2.5">
                <div className="flex h-[640px] flex-col overflow-hidden rounded-2xl bg-white 640:h-[780px]">
                    <SessionHeader patient={patient} />
                    <div className="flex min-h-0 flex-1 flex-col bg-thamar-black">{children}</div>
                </div>
            </PanelCard>

            <SessionSidebar patient={patient} />
        </div>
    </div>
);

export default SessionLayout;
