import api from "../api/api";

export const debounce = <T extends (...args: any[]) => void>(
    fn: T,
    delay = 400
) => {
    let timeout: ReturnType<typeof setTimeout>;

    return (...args: Parameters<T>) => {
        clearTimeout(timeout);

        timeout = setTimeout(() => {
            fn(...args);
        }, delay);
    };
};

export const validateField = async (route: string, value: string) => {
    const res = await api.post(route, { value });
    return res.data.valid;
};