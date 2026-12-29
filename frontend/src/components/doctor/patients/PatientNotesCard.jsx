const timestamp = new Intl.DateTimeFormat("en-IN", { dateStyle: "medium", timeStyle: "short" });

export default function PatientNotesCard({ notes }) {
    return (
        <section className="flex h-44 min-h-0 flex-col rounded-2xl bg-child-of-light p-[10px] min-[1300px]:h-0 min-[1300px]:min-h-28 min-[1300px]:flex-1">
            <h2 className="mb-1 font-poppins text-lg font-medium 2xl:text-xl">Notes</h2>
            <div tabIndex={0} role="region" aria-label="Patient notes"
                className="min-h-0 flex-1 divide-y divide-bellflower-blue overflow-y-auto overscroll-contain rounded-[14px] border border-bellflower-blue bg-white px-3.5 font-lato text-dim-grey">
                {notes.isPending ? <p className="py-2" role="status">Loading notes…</p>
                    : notes.isError ? <button type="button" className="py-2 underline" onClick={() => notes.refetch()}>Could not load notes. Retry</button>
                    : !notes.data.length ? <p className="py-2">No notes added yet.</p>
                    : notes.data.map(({ id, created_at, note }) => (
                        <article key={id} className="flex flex-wrap gap-x-4 py-2">
                            <time className="text-sm leading-6" dateTime={created_at}>{timestamp.format(new Date(created_at))}</time>
                            <p className="min-w-0 flex-[1_1_16rem] whitespace-pre-wrap [overflow-wrap:anywhere]">{note}</p>
                        </article>
                    ))}
            </div>
        </section>
    );
}
