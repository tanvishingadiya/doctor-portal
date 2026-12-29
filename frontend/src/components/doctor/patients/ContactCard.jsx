//imports
import callIcon from "../../../assets/icons/doctor/calloutline.svg";
import emailIcon from "../../../assets/icons/doctor/email.svg";
import locationIcon from "../../../assets/icons/doctor/locationoutline.svg";

//give name to their matching icons
const ICONS = {
    call: callIcon,
    mail: emailIcon,
    location: locationIcon,
};


const ContactCard = ({ title, rows }) => (
    <section className="flex min-w-0 flex-col rounded-2xl bg-himalayan-white px-2.5 py-5 2xl:min-h-[475px]">

        {/* Displays the card heading passed through props. */}
        <h3 className="flex min-h-[49px] items-center px-1 font-poppins text-lg font-medium text-black 2xl:text-[20px]">
            {title}
        </h3>

        <div className="mt-5 flex-1 rounded-[14px] bg-white px-2.5 pb-5 pt-2.5">

            {/* Creates one row for every contact detail. */}
            {rows.map(([label, value, icon]) => (
                <div
                    key={label}
                    className="flex min-h-[88px] flex-col justify-center gap-3 border-b border-bellflower-blue px-5 py-2.5 last:border-b-0 2xl:min-h-[104px] 2xl:gap-[18px]"
                >
                    {/* Displays the detail label. */}
                    <p className="font-lato text-base font-medium text-dim-grey 2xl:text-[18px]">
                        {label}
                    </p>

                    {/* Displays the optional icon and its corresponding value. */}
                    <p className="flex items-start gap-3 font-lato text-base text-black">
                        {ICONS[icon] && (
                            <img
                                src={ICONS[icon]}
                                alt=""
                                aria-hidden="true"
                                className="h-6 w-6 shrink-0 object-contain"
                            />
                        )}

                        <span className="min-w-0 break-words">{value}</span>
                    </p>
                </div>
            ))}
        </div>
    </section>
);

export default ContactCard;
