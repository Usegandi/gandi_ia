import { useState, FormEvent } from 'react';
import api from '../services/api';

interface AuthFormOptions {
    onSuccess: (data: any) => void;
    onError?: (error: string) => void;
    endpoint: string;
}

/**
 * Custom hook following SOLID principles (Inversion of Control) to handle auth form logic.
 * Decouples logic from view, making it testable and reusable.
 */
export const useAuthForm = (options: AuthFormOptions) => {
    const [formData, setFormData] = useState<Record<string, string>>({});
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const handleChange = (name: string, value: string) => {
        setFormData((prev) => ({ ...prev, [name]: value }));
        if (error) setError(null);
    };

    const handleSubmit = async (e: FormEvent) => {
        e.preventDefault();
        setIsLoading(true);
        setError(null);

        try {
            const response = await api.post(options.endpoint, formData);
            options.onSuccess(response.data);
        } catch (err: any) {
            const data = err.response?.data;
            let errorMessage = 'Ha ocurrido un error inesperado. Inténtalo de nuevo.';
            
            if (data) {
                if (typeof data === 'string') {
                    errorMessage = data;
                } else if (data.non_field_errors) {
                    errorMessage = Array.isArray(data.non_field_errors) ? data.non_field_errors[0] : data.non_field_errors;
                } else if (data.detail) {
                    errorMessage = data.detail;
                } else if (data.error) {
                    errorMessage = data.error;
                } else {
                    // Get first error from any field
                    const firstKey = Object.keys(data)[0];
                    if (firstKey) {
                        const fieldError = data[firstKey];
                        errorMessage = Array.isArray(fieldError) ? `${firstKey}: ${fieldError[0]}` : `${firstKey}: ${fieldError}`;
                    }
                }
            }
            
            setError(errorMessage);
            if (options.onError) options.onError(errorMessage);
        } finally {
            setIsLoading(false);
        }
    };

    return {
        formData,
        isLoading,
        error,
        handleChange,
        handleSubmit,
    };
};
