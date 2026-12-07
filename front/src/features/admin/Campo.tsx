import type { ReactNode } from 'react';

// Un campo de formulario con su etiqueta. Todas las pantallas de
// administración usan el mismo para que los formularios se vean iguales.
export function Campo({ etiqueta, children }: { etiqueta: string; children: ReactNode }) {
    return (
        <label className="campo">
            <span>{etiqueta}</span>
            {children}
        </label>
    );
}

// El pie de un formulario: guardar, cancelar y el error del servidor.
export function AccionesFormulario({
    guardando,
    error,
    onCancelar,
    etiqueta = 'Guardar',
}: {
    guardando: boolean;
    error: string | null;
    onCancelar?: () => void;
    etiqueta?: string;
}) {
    return (
        <>
            {error && <p className="error">{error}</p>}
            <div className="form-acciones">
                {onCancelar && (
                    <button type="button" className="boton" onClick={onCancelar}>
                        Cancelar
                    </button>
                )}
                <button type="submit" className="boton boton-primario" disabled={guardando}>
                    {guardando ? 'Guardando...' : etiqueta}
                </button>
            </div>
        </>
    );
}
