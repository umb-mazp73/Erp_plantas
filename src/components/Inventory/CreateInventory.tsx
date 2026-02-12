import { useState } from "react";
import {
    Leaf,
    Barcode,
    DollarSign,
    Package,
    ChevronLeft,
    ChevronRight,
    CheckCircle,
    X,
} from "lucide-react";
import { InventarioService } from "../../services/inventarioService";
import type { Planta } from "../../types/inventario.types";

interface Props {
    onClose: () => void;
    onSuccess: () => void;
}

type PlantaForm = Omit<Planta, "precio" | "stock"> & {
    precio: string;
    stock: string;
};

const CreatePlantaWizard = ({ onClose, onSuccess }: Props) => {
    const [step, setStep] = useState(1);
    const [loading, setLoading] = useState(false);

    const [form, setForm] = useState<PlantaForm>({
        id: "",
        botanico: "",
        comun: "",
        sku: "",
        stock: "",
        estado: "disponible",
        precio: "",
    });

    const handleChange = (field: keyof PlantaForm, value: any) => {
        setForm((prev) => ({ ...prev, [field]: value }));
    };

    const nextStep = () => {
        if (step === 1) {
            if (!form.id || !form.botanico || !form.comun) {
                alert("Completa todos los campos");
                return;
            }
        }

        if (step === 2) {
            if (!form.sku || !form.precio || Number(form.precio) <= 0) {
                alert("SKU y precio válido son obligatorios");
                return;
            }
        }

        setStep((prev) => prev + 1);
    };

    const prevStep = () => setStep((prev) => prev - 1);

    const handleSubmit = async () => {
        if (!form.stock) {
            alert("El stock es obligatorio");
            return;
        }

        try {
            setLoading(true);

            await InventarioService.crearPlanta({
                ...form,
                precio: Number(form.precio),
                stock: Number(form.stock),
            });

            alert("Planta creada correctamente 🌱");

            onSuccess();
            onClose();
        } catch (error: any) {
            alert(error.message || "Error al crear la planta");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
            <div className="max-w-3xl w-full bg-white p-8 rounded-2xl shadow-xl relative">
                <button
                    onClick={onClose}
                    className="absolute top-4 right-4 text-gray-400 hover:text-red-500 transition"
                >
                    <X size={20} />
                </button>

                <div className="flex items-center justify-between mb-10">
                    {[1, 2, 3].map((s) => (
                        <div
                            key={s}
                            className={`flex-1 text-center font-semibold ${step >= s ? "text-green-600" : "text-gray-400"
                                }`}
                        >
                            Paso {s}
                        </div>
                    ))}
                </div>

                {step === 1 && (
                    <div className="space-y-6">
                        <h2 className="text-xl font-bold flex items-center gap-2">
                            <Leaf size={20} /> Información de la Planta
                        </h2>

                        <input
                            type="text"
                            placeholder="ID de la planta"
                            className="w-full border p-3 rounded-lg focus:ring-2 focus:ring-green-500"
                            value={form.id}
                            onChange={(e) => handleChange("id", e.target.value)}
                        />

                        <input
                            type="text"
                            placeholder="Nombre botánico"
                            className="w-full border p-3 rounded-lg focus:ring-2 focus:ring-green-500"
                            value={form.botanico}
                            onChange={(e) => handleChange("botanico", e.target.value)}
                        />

                        <input
                            type="text"
                            placeholder="Nombre común"
                            className="w-full border p-3 rounded-lg focus:ring-2 focus:ring-green-500"
                            value={form.comun}
                            onChange={(e) => handleChange("comun", e.target.value)}
                        />
                    </div>
                )}

                {step === 2 && (
                    <div className="space-y-6">
                        <h2 className="text-xl font-bold flex items-center gap-2">
                            <Barcode size={20} /> Detalles Comerciales
                        </h2>

                        <input
                            type="text"
                            placeholder="SKU"
                            className="w-full border p-3 rounded-lg focus:ring-2 focus:ring-green-500"
                            value={form.sku}
                            onChange={(e) => handleChange("sku", e.target.value)}
                        />

                        <div className="relative">
                            <DollarSign
                                className="absolute left-3 top-3 text-gray-400"
                                size={18}
                            />
                            <input
                                type="number"
                                min="0"
                                placeholder="Precio"
                                className="w-full border p-3 pl-10 rounded-lg focus:ring-2 focus:ring-green-500"
                                value={form.precio}
                                onChange={(e) => handleChange("precio", e.target.value)}
                            />
                        </div>
                    </div>
                )}

                {step === 3 && (
                    <div className="space-y-6">
                        <h2 className="text-xl font-bold flex items-center gap-2">
                            <Package size={20} /> Inventario
                        </h2>

                        <input
                            type="number"
                            min="0"
                            placeholder="Stock inicial"
                            className="w-full border p-3 rounded-lg focus:ring-2 focus:ring-green-500"
                            value={form.stock}
                            onChange={(e) => {
                                const value = e.target.value;
                                handleChange("stock", value);
                                handleChange(
                                    "estado",
                                    value === "" || Number(value) === 0
                                        ? "agotado"
                                        : "disponible"
                                );
                            }}
                        />

                        <div className="flex gap-4">
                            <div
                                className={`flex-1 p-4 border rounded-xl text-center ${form.estado === "disponible"
                                        ? "border-green-500 bg-green-50"
                                        : ""
                                    }`}
                            >
                                Disponible
                            </div>

                            <div
                                className={`flex-1 p-4 border rounded-xl text-center ${form.estado === "agotado"
                                        ? "border-red-500 bg-red-50"
                                        : ""
                                    }`}
                            >
                                Agotado
                            </div>
                        </div>
                    </div>
                )}

                <div className="flex justify-between mt-10">
                    {step > 1 && (
                        <button
                            onClick={prevStep}
                            className="flex items-center gap-2 px-5 py-2 border rounded-lg hover:bg-gray-100"
                        >
                            <ChevronLeft size={16} /> Anterior
                        </button>
                    )}

                    {step < 3 ? (
                        <button
                            onClick={nextStep}
                            className="flex items-center gap-2 px-5 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700"
                        >
                            Siguiente <ChevronRight size={16} />
                        </button>
                    ) : (
                        <button
                            onClick={handleSubmit}
                            disabled={loading}
                            className="flex items-center gap-2 px-6 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 disabled:opacity-50"
                        >
                            <CheckCircle size={18} />
                            {loading ? "Guardando..." : "Guardar Planta"}
                        </button>
                    )}
                </div>
            </div>
        </div>
    );
};

export default CreatePlantaWizard;
