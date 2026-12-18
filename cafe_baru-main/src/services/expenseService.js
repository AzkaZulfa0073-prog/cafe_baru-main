
import { supabase } from '../supabaseClient';

// Menambahkan pengeluaran
export const addExpense = async (newExp) => {
    const { data, error } = await supabase
        .from('expenses')
        .insert([{ ...newExp }])
        .select();

    if (error) throw error;
    return data[0];
};

// Memperbarui pengeluaran
export const updateExpense = async (id, updatedExp) => {
    const { data, error } = await supabase
        .from('expenses')
        .update(updatedExp)
        .eq('id', id)
        .select();

    if (error) throw error;
    return data[0];
};

// Menghapus pengeluaran
export const deleteExpense = async (id) => {
    const { error } = await supabase
        .from('expenses')
        .delete()
        .eq('id', id);

    if (error) throw error;
};
