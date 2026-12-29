import Button from "../../common/Button";

const BASE =
    "inline-flex h-12 min-w-[150px] cursor-pointer items-center justify-center rounded-[10px]! border border-biloxi-blue px-6 font-lato text-base font-normal transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-biloxi-blue/40";


const FormActions = ({ onCancel, className = "mt-10" }) => (
    <div className={`${className} flex flex-wrap items-center justify-center gap-4`}>
        <Button
            type="submit"
            variant="unstyled"
            size="unstyled"
            shine
            className={`${BASE} bg-biloxi-blue text-white hover:bg-medium-persian-blue`}
        >
            Save
        </Button>
        <Button
            type="button"
            variant="unstyled"
            size="unstyled"
            shine
            onClick={onCancel}
            className={`${BASE} bg-chrome-white-e8f2fa text-biloxi-blue hover:bg-azureish-white`}
        >
            Cancel
        </Button>
    </div>
);

export default FormActions;