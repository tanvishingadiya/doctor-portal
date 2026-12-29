import AdminButton from "./common/AdminButton";
import blackDotIcon from "../../assets/icons/admin/blackdot.svg";

const DashboardPanel = ({ title, items, query }) => (
    <section aria-label={title} className="h-[524px] min-w-0 rounded-[12px] bg-frosted-sky-blue px-[34px] py-4">
        <h2 className="mb-[21px] font-poppins text-[24px] font-medium leading-[36px] text-black">
            {title}
        </h2>
        {query?.isLoading ? <p role="status">Loading…</p> : query?.isError ? <p role="alert">Unable to load. <button type="button" onClick={() => query.refetch()} className="text-azul underline">Retry</button></p> : <div className="grid min-w-0 gap-[21px]">
            {items.map((item) => (
                <article
                    key={item.title}
                    className="flex h-[89px] w-full min-w-0 flex-col gap-2 rounded-[10px] border border-shadow-gargoyle-alt-1 bg-white px-[25px] py-[7px] text-black sm:flex-row sm:items-center sm:justify-between"
                    style={item.backgroundColor ? { backgroundColor: item.backgroundColor } : undefined}
                >
                    <div className="flex min-w-0 flex-1 flex-col justify-between">
                        <h3 className="flex min-w-0 -translate-y-[8px] flex-wrap items-center gap-x-[15px] font-poppins text-[18px] font-medium leading-[18px]">
                            <span className="break-words">{item.title}</span>
                            <img src={blackDotIcon} alt="" aria-hidden="true" className="h-[5px] w-[5px] shrink-0" />
                            <span className="break-words">{item.count}</span>
                        </h3>
                        {item.description && <p className="translate-y-[8px] break-words font-lato text-[15px] font-normal leading-[19px]">{item.description}</p>}
                    </div>
                    {item.buttons?.length > 0 && <div className="mt-[15px] flex w-full shrink-0 flex-wrap items-center justify-start gap-1 sm:w-auto sm:justify-end sm:self-start">
                        {item.buttons.map((button) => (
                            <AdminButton
                                key={button.label}
                                variant={button.variant}
                                size="micro"
                                radius="sm"
                                font="lato"
                                className={`${button.variant === "outline" ? "!border-link-blue !text-link-blue" : ""} h-[26px] ${item.buttons.length === 2 ? "w-[95px]" : "w-[99px]"} shrink-0 whitespace-nowrap font-normal`}
                                aria-label={`${button.label}: ${item.title}`}
                            >
                                {button.label}
                            </AdminButton>
                        ))}
                    </div>}
                </article>
            ))}
        </div>}
    </section>
);

const DashboardPanels = ({ actions = [], alerts = [], actionsQuery, alertsQuery }) => (
    <section aria-label="Pending actions and system alerts" className="mt-10 grid w-full min-w-0 grid-cols-1 gap-10 @min-[900px]/dashboard:grid-cols-2">
        <DashboardPanel title="Pending Actions Panel" items={actions} query={actionsQuery} />
        <DashboardPanel title="System Alerts" items={alerts} query={alertsQuery} />
    </section>
);

export default DashboardPanels;
