// -------------------------------------------------------- All imports ----------------------------------------------------//
import { Link } from "react-router-dom";
import ProviderActions from "./ProviderActions";
import ProviderIdentity from "./ProviderIdentity";
import VerificationBadge from "./VerificationBadge";

const ProviderCard = ({ provider, onApprove, onReject }) => {
    return (
        <li className="w-full rounded-xl border border-bellflower-blue bg-white p-4">
            {/* ----------------------------------------------- Name and Status ----------------------------------------------- */}

            <div className="flex w-full items-center justify-between gap-3">
                <Link to={`/admin/providers/${provider?.id}`} className="w-full transition-opacity hover:opacity-80">
                    <ProviderIdentity provider={provider} />
                </Link>
                <VerificationBadge status={provider?.verification} />
            </div>

            {/* ----------------------------------------------- Details ----------------------------------------------- */}

            <dl className="mt-4 grid w-full grid-cols-[auto_1fr] gap-x-4 gap-y-1.5 font-lato text-sm">
                <dt className="text-dim-grey">Specialty</dt>
                <dd className="text-black">{provider?.specialty}</dd>

                <dt className="text-dim-grey">License</dt>
                <dd className={provider?.license?.startsWith("Expiring") ? "text-haemoglobin-red" : "text-black"}>
                    {provider?.license}
                </dd>

                <dt className="text-dim-grey">Country/State</dt>
                <dd className="text-black">{provider?.country}</dd>

                <dt className="text-dim-grey">Last active</dt>
                <dd className="text-black">{provider?.lastActive}</dd>
            </dl>

            {/* ----------------------------------------------- Actions ----------------------------------------------- */}

            <div className="mt-3 flex w-full justify-end border-t border-child-of-light pt-3">
                <ProviderActions provider={provider} onApprove={onApprove} onReject={onReject} />
            </div>
        </li>
    );
};

export default ProviderCard;