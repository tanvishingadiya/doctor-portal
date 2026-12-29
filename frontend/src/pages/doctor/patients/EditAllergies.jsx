import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { patientName, updateAllergies } from "../../../services/doctor/patientsService";

export default function EditAllergies({ patient, sessionKey, onClose }) {
    const cache = useQueryClient();
    const [original] = useState(patient.allergies);
    const [rows, setRows] = useState(() => original.map((name, key) => ({ key, name, previous: name })));
    const save = useMutation({
        mutationFn: () => updateAllergies(patient.patient_id, original,
            rows.map(({ name, previous }) => ({ name: name.trim(), previous }))),
        onSuccess: async (allergies) => {
            const key = ["doctor", "patients", sessionKey];
            cache.setQueryData([...key, "detail", String(patient.patient_id)], old => old && { ...old, allergies });
            await cache.invalidateQueries({ queryKey: key });
            onClose();
        },
    });

    return (
        <form className="rounded-2xl bg-himalayan-white p-5 font-poppins" onSubmit={event => {
            event.preventDefault();
            if (!save.isPending) save.mutate();
        }}>
            <h1 className="text-xl font-medium">Edit Allergies</h1>
            <p className="mt-2 text-dim-grey">{patientName(patient)} · Patient ID {patient.patient_id}</p>
            <fieldset disabled={save.isPending} className="mt-5 grid min-w-0 gap-4 rounded-xl bg-white p-4">
                {!rows.length && <p>No allergies recorded.</p>}
                {rows.map((row, index) => (
                    <div key={row.key} className="flex items-center gap-3">
                        <input aria-label={`Allergy ${index + 1}`} required pattern=".*\S.*" maxLength={120}
                            className="min-w-0 flex-1 rounded-xl border border-bellflower-blue p-3"
                            placeholder="Enter allergy" value={row.name}
                            onChange={event => setRows(rows.map(r => r === row ? { ...r, name: event.target.value } : r))} />
                        <button type="button" className="text-red-700" aria-label={`Remove allergy ${index + 1}`}
                            onClick={() => setRows(rows.filter(r => r !== row))}>Remove</button>
                    </div>
                ))}
                <button type="button" className="w-fit text-biloxi-blue"
                    onClick={() => setRows([...rows, { key: (rows.at(-1)?.key ?? -1) + 1, previous: null, name: "" }])}>
                    + Add Allergy
                </button>
                {save.isError && <p role="alert" className="text-red-700">
                    {save.error.response?.data?.message || "Could not save allergies. Please try again."}
                </p>}
                <div className="flex flex-wrap gap-3">
                    <button type="submit" className="rounded-xl bg-biloxi-blue px-6 py-3 text-white">
                        {save.isPending ? "Saving…" : "Save Changes"}
                    </button>
                    <button type="button" className="rounded-xl border px-6 py-3" onClick={onClose}>Cancel</button>
                </div>
            </fieldset>
        </form>
    );
}
