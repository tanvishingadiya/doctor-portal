// Reusable table component for displaying patient-related records.

const TabTable = ({
    caption,
    columns,
    rows,
    rowKey,
    renderCell,
    minWidth = 640,
}) => {

    // Add all column widths to calculate their proportional table widths.
    const total = columns.reduce(
        (sum, column) => sum + column.width,
        0
    );

    return (
        <div className="w-full min-w-0 rounded-[14px] bg-white py-2.5">

            {/* Allows horizontal scrolling when the table is wider than its container. */}
            <div className="relative w-full overflow-x-auto px-[14px]">
                <table
                    className="w-full table-fixed border-collapse text-left"
                    style={{ minWidth }}
                >

                    {/* Provides an accessible table description for screen readers. */}
                    <caption className="sr-only">{caption}</caption>

                    {/* Calculates and sets each column's width proportionally. */}
                    <colgroup>
                        {columns.map((column) => (
                            <col
                                key={column.key}
                                style={{
                                    width: `${((column.width / total) * 100).toFixed(2)}%`,
                                }}
                            />
                        ))}
                    </colgroup>

                    {/* Displays the table column headings. */}
                    <thead>
                        <tr className="h-[68px] border-b border-child-of-light">
                            {columns.map((column) => (
                                <th
                                    key={column.key}
                                    scope="col"
                                    className="px-3 font-poppins text-base font-medium text-liberty-blue 2xl:px-6 2xl:text-[18px]"
                                >
                                    {/* Shows the heading or an accessible label for action columns. */}
                                    {column.label ?? (
                                        <span className="sr-only">Actions</span>
                                    )}
                                </th>
                            ))}
                        </tr>
                    </thead>

                    <tbody>
                        {/* Renders table rows when records are available. */}
                        {rows.length > 0 ? (
                            rows.map((row, index) => (
                                <tr
                                    key={rowKey(row)}
                                    className="h-[80px] border-b border-child-of-light last:border-b-0 hover:bg-frost-white"
                                >
                                    {/* Renders each cell using the supplied renderCell function. */}
                                    {/* render ceel function handles different things in different pages.*/}
                                    {/*basically it handles columns and its value*/}
                                    {columns.map((column) => (
                                        <td
                                            key={column.key}
                                            className="px-3 font-lato text-sm text-dim-grey 2xl:px-6 2xl:text-[16px]"
                                        >
                                            {renderCell(row, column, index)}
                                        </td>
                                    ))}
                                </tr>
                            ))
                        ) : (
                            // Displays a message when there are no records.
                            <tr>
                                <td
                                    colSpan={columns.length}
                                    className="px-6 py-12 text-center font-lato text-base text-dim-grey"
                                >
                                    Nothing to show yet.
                                </td>
                            </tr>
                        )}
                    </tbody>
                </table>
            </div>
        </div>
    );
};

export default TabTable;
