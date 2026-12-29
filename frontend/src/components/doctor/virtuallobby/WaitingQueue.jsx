import PanelCard from "../common/PanelCard";
import EmptyMessage from "../common/EmptyMessage";
import QueueCard from "./QueueCard";

const HEADING = "m-0 font-lato text-xl font-bold text-dim-black";


const WaitingQueue = ({ queue, selectedId, onSelect }) => (
    <PanelCard title="Waiting Queue" headingId="waiting-queue-heading" headingClassName={HEADING} variant="compact" className="pb-5">
        {queue.length > 0 ? (
            <ul className="m-0 flex list-none flex-col gap-4 p-0">
                {queue.map((patient) => (
                    <QueueCard
                        key={patient.id}
                        patient={patient}
                        isSelected={patient.id === selectedId}
                        onSelect={onSelect}
                    />
                ))}
            </ul>
        ) : (
            <EmptyMessage className="rounded-[10px] bg-white">No patients are waiting right now.</EmptyMessage>
        )}
    </PanelCard>
);

export default WaitingQueue;
