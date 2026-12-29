const ReportsTable = ({ columns, rows }) => {
    const total = columns.reduce((sum, column) => sum + column.width, 0);

    return (
        <div className="w-full rounded-[10px] border border-shadow-gargoyle bg-white p-2 640:p-4 1536:px-[5px] 1536:py-[7px]">
            <div className="w-full overflow-x-auto">
                <table className="w-full min-w-[1000px] table-fixed border-collapse text-left">
                    <caption className="sr-only">Detailed consultation reports</caption>

                    <colgroup>
                        {columns.map((column) => (
                            <col key={column.key} style={{ width: `${((column.width / total) * 100).toFixed(2)}%` }} />
                        ))}
                    </colgroup>

                    <thead>
                        <tr className="h-[68px] border-b border-child-of-light">
                            {columns.map((column) => (
                                <th
                                    key={column.key}
                                    scope="col"
                                    className="px-6 font-poppins text-base font-medium text-liberty-blue 1536:text-[22px]"
                                >
                                    {column.label}
                                </th>
                            ))}
                        </tr>
                    </thead>

                    <tbody>
                        {rows.length ? rows.map((row) => (
                            <tr
                                key={row.id}
                                className="h-[72px] border-b border-child-of-light last:border-b-0 hover:bg-frost-white 1536:h-[108px]"
                            >
                                {columns.map((column) => (
                                    <td
                                        key={column.key}
                                        className={`whitespace-nowrap px-6 text-base text-dim-grey 1536:text-[22px] ${
                                            column.key === "type" ? "font-lato" : "font-poppins"
                                        }`}
                                    >
                                        {row[column.key]}
                                    </td>
                                ))}
                            </tr>
                        )) : <tr><td colSpan={columns.length} className="h-24 px-6 text-center font-lato text-base text-dim-grey">No consultation records for this period.</td></tr>}
                    </tbody>
                </table>
            </div>
        </div>
    );
};

export default ReportsTable;
