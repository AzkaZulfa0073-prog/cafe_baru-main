
import { supabase } from '../supabaseClient';
import {
    initialMenuItems,
    initialOrders,
    initialExpenses
} from '../data';

export const fetchCafeData = async () => {
    try {
        const { data: menuData, error: menuError } = await supabase
            .from('products')
            .select('*')
            .order('name');

        if (menuError) throw menuError;

        const { data: orderData, error: orderError } = await supabase
            .from('orders')
            .select('*')
            .order('created_at', { ascending: false });

        if (orderError) throw orderError;

        const { data: itemsData, error: itemsError } = await supabase
            .from('order_items')
            .select('*, orders(created_at), products(name, image_url)')
            .order('id');

        const { data: expData, error: expError } = await supabase
            .from('expenses')
            .select('*')
            .order('date', { ascending: false });

        return {
            menuItems: menuData || initialMenuItems,
            orders: orderData || initialOrders,
            orderItems: !itemsError && itemsData ? itemsData : [],
            expenses: !expError && expData ? expData : initialExpenses
        };
    } catch (error) {
        console.error('Error fetching data:', error);

        return {
            menuItems: initialMenuItems,
            orders: initialOrders,
            orderItems: [],
            expenses: initialExpenses
        };
    }
};
