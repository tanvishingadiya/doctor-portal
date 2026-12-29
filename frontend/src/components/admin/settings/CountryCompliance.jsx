// --------------------------------------------------------- All Imports --------------------------------------------------------- //
import { useState } from "react";
import AdminButton from "../common/AdminButton";
import SettingsToggle from "./SettingsToggle";


// --------------------------------------------------------- Country Compliance Card --------------------------------------------------------- //
const CountryCompliance = ({ onSave }) => {
    // Keep the country input controlled by local state.
    const [country, setCountry] = useState("");
    const [requireConsent, setRequireConsent] = useState(false);
    const [dataPrivacy, setDataPrivacy] = useState(false);
    const [regionRestrictions, setRegionRestrictions] = useState(true);
    return (
        <section className="flex min-w-0 flex-col gap-4 rounded-[10px] bg-himalayan-white p-5 1024:min-h-[428px] 1024:gap-[22px] 1024:p-[34px] 1024:rounded-[16px]">
            <h2 className="font-poppins text-[18px] font-medium text-black">
                Country Specific Compliance
            </h2>
            <label className="flex flex-col gap-1 font-lato text-[14px] text-black 1024:text-[16px]">
                Country
                <input
                    type="text"
                    value={country}
                    onChange={(event) => setCountry(event.target.value)}
                    placeholder="India"
                    className="h-[38px] w-full rounded-[9px] border border-palladium bg-white px-3 font-lato text-[14px] text-black placeholder:text-dim-grey outline-none focus:border-cornflower-blue 1024:h-[44px] 1024:text-[16px]"
                />
            </label>
            {/* Configure consent, privacy, and regional restriction requirements. */}
            <div className="flex flex-col gap-3">
                <SettingsToggle
                    label="Require Consent Before Consultation"
                    checked={requireConsent}
                    onChange={setRequireConsent}
                />
                <SettingsToggle
                    label="Enable Data Privacy Compliance"
                    checked={dataPrivacy}
                    onChange={setDataPrivacy}
                />
                <SettingsToggle
                    label="Region-Based Restrictions"
                    checked={regionRestrictions}
                    onChange={setRegionRestrictions}
                />
            </div>
            <AdminButton
                radius="md"
                onClick={onSave}
                className="!h-[42px] !w-[160px] !px-4 !text-[14px] 1024:!h-[56px] 1024:!w-[210px] 1024:!text-[16px]"
            >
                Save Changes
            </AdminButton>
        </section>
    );
};

export default CountryCompliance;
