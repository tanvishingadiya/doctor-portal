// One question row with No / Yes radio buttons.
// answer: true = Yes, false = No. onChange gets true or false.
const LifestyleQuestion = ({ id, question, answer, onChange }) => {
    return (
        <div className="flex flex-col gap-3 border-b border-gray-200 py-5 last:border-b-0
1024:flex-row 1024:items-center 1024:justify-between 1024:gap-4">
            <p className="font-poppins text-[clamp(20px,1.15vw,21px)] text-gray800 pt-10px ">{question}</p>
            <div className="flex shrink-0 items-center gap-6 self-end 1024:self-auto">
                <label className="flex cursor-pointer items-center gap-3 text-[clamp(12px,1.1vw,20px)]
text-gray-800">
                    No
                    <input
                        type="radio"
                        name={id} /* same name = only one of No / Yes can be picked */
                        checked={answer === false}
                        onChange={() => onChange(false)}
                        className="h-5 w-5 cursor-pointer accent-cloisonne 1024:h-7 1024:w-7"
                    />
                </label>
                <label className="flex cursor-pointer items-center gap-3 text-[clamp(20px,1.1vw,22px)]
text-gray-800">
                    Yes
                    <input
                        type="radio"
                        name={id}
                        checked={answer === true}
                        onChange={() => onChange(true)}
                        className="h-5 w-5 cursor-pointer accent-cloisonne 1024:h-7 1024:w-7"
                    />
                </label>
            </div>
        </div>
    );
};
export default LifestyleQuestion;