import { useState } from "react";
import { basicInfo, lifestyleQuestions } from "../../../../data/patient/HealthData";
import BasicInfo from "./BasicInfo";
import LifestyleQuestion from "./LifestyleQuestion";
const Lifestyle = () => {
    const [questions, setQuestions] = useState(lifestyleQuestions);
    // Change the answer of one question and keep all the others the same
    const handleAnswer = (id, answer) => {
        setQuestions(questions.map((q) => (q.id === id ? { ...q, answer } : q)));
    };
    return (
        <div className="mt-4 space-y-4">
            <BasicInfo height={basicInfo.height} weight={basicInfo.weight} />
            <section className="rounded-2xl bg-white p-3 1024:p-4">
                <h2 className="font-poppins text-[clamp(14px,1.1vw,20px)] font-semibold text-gray900 pb-[26px]">My Lifestyle</h2>
                <div className="mt-4">
                    {questions.map((q) => (
                        <LifestyleQuestion
                            key={q.id}
                            id={q.id}
                            question={q.question}
                            answer={q.answer}
                            onChange={(answer) => handleAnswer(q.id, answer)}
                        />
                    ))}
                </div>
            </section>
        </div>
    );
};
export default Lifestyle;