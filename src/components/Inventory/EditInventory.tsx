import { useEffect, useState } from "react";
import {
    Leaf,
    Barcode,
    DollarSign,
    Package,
    X,
    Save,
} from "lucide-react";
import { InventarioService } from "../../services/inventarioService";
import type { Planta } from "../../types/inventario.types";

interface Props {
    plantaId: string;
    onClose: () => void;
    onSuccess: () => void;
}

const EditPlantaForm = ({ plantaId, onClose, onSuccess }: Props) => {
    const [loading, setLoading] = useState(false);

    const [form, setForm] = useState<Planta>({
        id: plantaId,
        botanico: "",
        comun: "",
        sku: "",
        stock: 0,
        estado: "disponible",
        precio: 0,
    });

    useEffect(() => {
        const fetchPlanta = async () => {
            try {
                const planta = await InventarioService.getById(plantaId);
                setForm(planta);
            } catch (error: any) {
                alert(error.message || "Error al cargar la planta");
            }
        };

        fetchPlanta();
    }, [plantaId]);

    const handleChange = (field: keyof Planta, value: any) => {
        setForm((prev) => ({ ...prev, [field]: value }));
    };

    const validateForm = () => {
        if (!form.id || !form.botanico || !form.comun || !form.sku) {
            alert("ID, nombres y SKU son obligatorios");
            return false;
        }

        if (form.precio <= 0) {
            alert("El precio debe ser mayor a 0");
            return false;
        }

        if (form.stock < 0) {
            alert("El stock no puede ser negativo");
            return false;
        }

        return true;
    };

    const handleSubmit = async () => {
        if (!validateForm()) return;

        try {
            setLoading(true);

            const payload: Planta = {
                ...form,
                estado: form.stock === 0 ? "agotado" : "disponible",
            };

            await InventarioService.actualizarPlanta(plantaId, payload);

            alert("Planta actualizada correctamente 🌿");
            onSuccess();
            onClose();
        } catch (error: any) {
            alert(error.message || "Error al actualizar la planta");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
            <div className="max-w-2xl w-full bg-white p-8 rounded-2xl shadow-xl relative">
                <button
                    onClick={onClose}
                    className="absolute top-4 right-4 text-gray-400 hover:text-red-500"
                >
                    <X size={20} />
                </button>

                <h2 className="text-2xl font-bold mb-8 flex items-center gap-2">
                    <Leaf size={22} /> Editar Planta
                </h2>

                <div className="space-y-5">
                    <input
                        type="text"
                        placeholder="ID de la planta"
                        className="w-full border p-3 rounded-lg bg-gray-100"
                        value={form.id}
                        disabled
                    />

                    <input
                        type="text"
                        placeholder="Nombre botánico"
                        className="w-full border p-3 rounded-lg"
                        value={form.botanico}
                        onChange={(e) => handleChange("botanico", e.target.value)}
                    />

                    <input
                        type="text"
                        placeholder="Nombre común"
                        className="w-full border p-3 rounded-lg"
                        value={form.comun}
                        onChange={(e) => handleChange("comun", e.target.value)}
                    />

                    <div className="relative">
                        <Barcode className="absolute left-3 top-3 text-gray-400" size={18} />
                        <input
                            type="text"
                            placeholder="SKU"
                            className="w-full border p-3 pl-10 rounded-lg"
                            value={form.sku}
                            onChange={(e) => handleChange("sku", e.target.value)}
                        />
                    </div>

                    <div className="relative">
                        <DollarSign
                            className="absolute left-3 top-3 text-gray-400"
                            size={18}
                        />
                        <input
                            type="number"
                            placeholder="Precio"
                            className="w-full border p-3 pl-10 rounded-lg"
                            value={form.precio}
                            onChange={(e) =>
                                handleChange("precio", Number(e.target.value))
                            }
                        />
                    </div>

                    <div className="relative">
                        <Package
                            className="absolute left-3 top-3 text-gray-400"
                            size={18}
                        />
                        <input
                            type="number"
                            placeholder="Stock"
                            className="w-full border p-3 pl-10 rounded-lg"
                            value={form.stock}
                            onChange={(e) => {
                                const value = Number(e.target.value);
                                handleChange("stock", value);
                                handleChange("estado", value === 0 ? "agotado" : "disponible");
                            }}
                        />
                    </div>

                    <div className="flex gap-4">
                        <div
                            className={`flex-1 p-3 text-center rounded-lg border ${form.estado === "disponible"
                                    ? "border-green-500 bg-green-50"
                                    : ""
                                }`}
                        >
                            Disponible
                        </div>
                        <div
                            className={`flex-1 p-3 text-center rounded-lg border ${form.estado === "agotado"
                                    ? "border-red-500 bg-red-50"
                                    : ""
                                }`}
                        >
                            Agotado
                        </div>
                    </div>
                </div>

                <div className="flex justify-end mt-8">
                    <button
                        onClick={handleSubmit}
                        disabled={loading}
                        className="flex items-center gap-2 px-6 py-3 bg-green-600 text-white rounded-lg hover:bg-green-700 disabled:opacity-50"
                    >
                        <Save size={18} />
                        {loading ? "Guardando..." : "Guardar Cambios"}
                    </button>
                </div>
            </div>
        </div>
    );
};

export default EditPlantaForm;
