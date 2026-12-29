// -------------------------------------------------------- All imports ----------------------------------------------------//
import { ErrorMessage, Field, useFormikContext } from 'formik'
import { Country, State } from 'country-state-city'
import dropdownIcon from '../../../assets/icons/auth/dropdown_icon.svg'

// -------------------------------------------------------- Constants ----------------------------------------------------//

// All countries for the select, built once outside the component (value = ISO code, label = name)
const countryOptions = Country.getAllCountries().map((country) => ({
    value: country.isoCode,
    label: country.name,
}))

// Class names for each look: "default" = doctor registration pages, "admin" = admin forms (Add Provider page)
// Both have a 10px gap (gap-2.5) between the label, the field and the error
const variantStyles = {
    default: {
        wrapper: 'flex w-full flex-col gap-2.5',
        label: 'block w-full font-poppins text-base font-medium text-black 768:text-[22px]',
        select: 'w-full cursor-pointer appearance-none rounded-[10px] border border-overcast-concrete bg-white/30 py-2.75 pl-3 pr-14 font-lato text-base outline-none focus:border-royal-blue disabled:cursor-not-allowed disabled:opacity-60 768:py-3.5',
        selectFilled: 'text-black',
        selectEmpty: 'text-charcoal-gray',
        chevronBox: 'pointer-events-none absolute right-0 top-0 flex h-full w-12 items-center justify-center rounded-r-[10px] border-l border-overcast-concrete text-black 768:w-14.25',
        icon: 'size-4.75 object-contain',
        textInput: 'w-full rounded-[10px] border border-overcast-concrete bg-white/30 px-3 py-3 font-lato text-base font-medium text-charcoal-gray outline-none placeholder:text-charcoal-gray focus:border-royal-blue 768:text-lg',
        error: 'font-lato text-sm text-red',
    },
    admin: {
        wrapper: 'flex w-full flex-col gap-2.5',
        label: 'block font-poppins text-base text-black 768:text-lg',
        select: 'w-full cursor-pointer appearance-none rounded-xl border border-shadow-gargoyle bg-white py-2.75 pl-5.25 pr-16 font-poppins text-base outline-none focus:border-biloxi-blue disabled:cursor-not-allowed disabled:opacity-60 768:py-3.5',
        selectFilled: 'text-black',
        selectEmpty: 'text-dove-grey',
        chevronBox: 'pointer-events-none absolute right-0 top-0 flex h-full w-14.25 items-center justify-center rounded-r-xl border-l-[0.5px] border-armoury',
        icon: 'size-5 object-contain',
        textInput: 'w-full rounded-xl border border-shadow-gargoyle bg-white py-2.75 pl-5.25 pr-5 font-poppins text-base text-black outline-none placeholder:text-dove-grey focus:border-biloxi-blue 768:py-3.5',
        error: 'font-poppins text-sm text-red',
    },
}

// Country + State/Region fields: the state list depends on the selected country
// countryName / stateName = the formik field names (a page with two of these needs different names)
const CountryStateFields = ({
    countryName = 'country',
    stateName = 'state',
    countryLabel = 'Country',
    stateLabel = 'State / Region',
    variant = 'default',
}) => {
    // -------------------------------------------------------- All Hooks ----------------------------------------------------//

    const { values, setFieldValue } = useFormikContext()

    // Class names of the chosen variant
    const styles = variantStyles?.[variant] ?? variantStyles.default

    // -------------------------------------------------------- Derived Data ----------------------------------------------------//

    const countryValue = values?.[countryName]
    const stateValue = values?.[stateName]

    // States of the selected country (empty until a country is selected)
    const stateOptions = countryValue
        ? State.getStatesOfCountry(countryValue)?.map((state) => ({
            value: state?.isoCode,
            label: state?.name,
        }))
        : []

    // A few countries have no states in the list, so a text box is shown instead of the dropdown
    const isStateTextInput = countryValue && stateOptions?.length === 0

    // -------------------------------------------------------- Handler Functions ----------------------------------------------------//

    // Sets the country and clears the state, because the old state may not belong to the new country
    const handleCountryChange = (event) => {
        setFieldValue(countryName, event?.target?.value)
        setFieldValue(stateName, '')
    }

    return (
        <>
            {/* ----------------------------------------------- Country ----------------------------------------------- */}

            <div className={styles.wrapper}>
                <label htmlFor={countryName} className={styles.label}>
                    {countryLabel} <span className="ml-1 text-red">*</span>
                </label>
                <div className="relative w-full">
                    {/* appearance-none removes the browser arrow, so our own icon is used */}
                    {/* value falls back to '' so the "Select country" placeholder shows when the form has no value yet */}
                    <Field
                        as="select"
                        id={countryName}
                        name={countryName}
                        value={countryValue ?? ''}
                        onChange={handleCountryChange}
                        className={`${styles.select} ${countryValue ? styles.selectFilled : styles.selectEmpty}`}
                    >
                        <option value="" disabled className={styles.selectEmpty}>
                            Select country
                        </option>
                        {countryOptions?.map((option) => (
                            <option key={option?.value} value={option?.value} className="text-black">
                                {option?.label}
                            </option>
                        ))}
                    </Field>
                    {/* pointer-events-none so a click goes through to the select */}
                    <div className={styles.chevronBox}>
                        <img src={dropdownIcon} alt="" aria-hidden="true" className={styles.icon} />
                    </div>
                </div>
                <ErrorMessage name={countryName} component="p" className={styles.error} />
            </div>

            {/* ----------------------------------------------- State / Region ----------------------------------------------- */}

            <div className={styles.wrapper}>
                <label htmlFor={stateName} className={styles.label}>
                    {stateLabel} <span className="ml-1 text-red">*</span>
                </label>

                {isStateTextInput ? (
                    // Country without states: the user types the state / region
                    <Field
                        id={stateName}
                        name={stateName}
                        type="text"
                        placeholder="Enter state / region"
                        className={styles.textInput}
                    />
                ) : (
                    // Normal case: dropdown, disabled until a country is selected
                    <div className="relative w-full">
                        <Field
                            as="select"
                            id={stateName}
                            name={stateName}
                            value={stateValue ?? ''}
                            disabled={!countryValue}
                            className={`${styles.select} ${stateValue ? styles.selectFilled : styles.selectEmpty}`}
                        >
                            <option value="" disabled className={styles.selectEmpty}>
                                {countryValue ? 'Select state / region' : 'Select country first'}
                            </option>
                            {stateOptions?.map((option) => (
                                <option key={option?.value} value={option?.value} className="text-black">
                                    {option?.label}
                                </option>
                            ))}
                        </Field>
                        <div className={styles.chevronBox}>
                            <img src={dropdownIcon} alt="" aria-hidden="true" className={styles.icon} />
                        </div>
                    </div>
                )}

                <ErrorMessage name={stateName} component="p" className={styles.error} />
            </div>
        </>
    )
}

export default CountryStateFields