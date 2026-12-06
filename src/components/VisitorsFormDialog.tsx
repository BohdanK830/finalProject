import {zodResolver} from "@hookform/resolvers/zod";
import {useForm} from "react-hook-form";
import {useRef, useEffect} from "react";
import type {Visitor} from "../types/library.types";
import { type VisitorFormValues, visitorSchema} from "../schemas/librarySchemas";

interface VisitorsFormDialogProps {
    open: boolean;
    visitor: Visitor | null;
    onClose: () => void;
    onSubmitData: (data: VisitorFormValues) => Promise<void>;
}

export function VisitorsFormDialog({open, visitor, onClose, onSubmitData}: VisitorsFormDialogProps) {
    const dialogRef = useRef<HTMLDialogElement>(null);
    const {register, handleSubmit, reset, setError, formState: {errors, isSubmitting}} = useForm<VisitorFormValues>({
        resolver: zodResolver(visitorSchema),
        defaultValues: { fullName: "", phone: "" },
    }); 

    useEffect(() => {
        const dialog = dialogRef.current;
        if (!dialog) return;
        if (open) {
            if (visitor) {
                reset({ fullName: visitor.fullName, phone: visitor.phone});
            } else {
                reset({ fullName: "", phone: "" });
            }
            if (!dialog.open) dialog.showModal();
        } else if (dialog.open) {
            dialog.close();
        }
    }, [open, visitor, reset]);

    const onSubmit = async (values: VisitorFormValues) => {
        try {
            await onSubmitData(values)
            onClose()
        } catch (err) {
            setError("root", {
            message: err instanceof Error ? err.message : "Помилка збереження. Перевірте з'єднання із сервером.",
            })
        }
    }

    return (
        <dialog ref={dialogRef} className="modal-dialog" onClose={onClose}>
            <div className="modal-header">
                <h3>{visitor ? "Edit Visitor" : "Add Visitor"}</h3>
                <button type="button" className="close-btn" onClick={onClose}>X</button>
            </div>
            <form onSubmit={handleSubmit(onSubmit)} className="modal-form">
                <div className="form-field">
                    <label>Full Name</label>
                    <input {...register("fullName")}/>
                    {errors.fullName && (
                        <span className="error">{errors.fullName.message}</span>
                    )}
                </div>
                <div className="form-field">
                    <label>Phone number</label>
                    <input {...register("phone")} placeholder="Enter phone number"/>
                    {errors.phone && (
                        <span className="error">{errors.phone.message}</span>
                    )}
                </div>
                {errors.root && <p className="error">{errors.root.message}</p>}
                <button type="submit" className="save-btn" disabled={isSubmitting}>
                    Save
                </button>
            </form>
        </dialog>
    );
}