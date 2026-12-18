
import { supabase } from '../supabaseClient';

// Menambahkan produk baru
export const addProduct = async (newItem) => {
    const { data, error } = await supabase
        .from('products')
        .insert([{ ...newItem }])
        .select();

    if (error) throw error;

    return data[0];
};

// Menghapus produk
export const deleteProduct = async (id) => {
    const { error } = await supabase
        .from('products')
        .delete()
        .eq('id', id);

    if (error) throw error;
};

// Memperbarui data produk
export const updateProduct = async (id, updatedData) => {
    const { data, error } = await supabase
        .from('products')
        .update(updatedData)
        .eq('id', id)
        .select();

    if (error) throw error;

    return data[0];
};

// Mengubah status aktif produk
export const toggleProductStatus = async (id, is_active, deactivated_at) => {
    const { error } = await supabase
        .from('products')
        .update({ is_active, deactivated_at })
        .eq('id', id);

    if (error) throw error;
};
