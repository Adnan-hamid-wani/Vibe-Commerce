import { createClient } from 'npm:@supabase/supabase-js@2.57.4';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type, Authorization, X-Client-Info, Apikey',
};

const MOCK_USER_ID = '00000000-0000-0000-0000-000000000000';

Deno.serve(async (req: Request) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, {
      status: 200,
      headers: corsHeaders,
    });
  }

  try {
    const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
    const supabaseKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
    const supabase = createClient(supabaseUrl, supabaseKey);

    const url = new URL(req.url);
    const path = url.pathname.replace('/api/', '');

    // GET /api/products - Get all products
    if (path === 'products' && req.method === 'GET') {
      const { data, error } = await supabase
        .from('products')
        .select('*')
        .order('name');

      if (error) throw error;

      return new Response(JSON.stringify(data), {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    // GET /api/cart - Get cart items with product details
    if (path === 'cart' && req.method === 'GET') {
      const { data, error } = await supabase
        .from('cart_items')
        .select(`
          id,
          product_id,
          quantity,
          products (
            id,
            name,
            price,
            image_url,
            stock
          )
        `)
        .eq('user_id', MOCK_USER_ID);

      if (error) throw error;

      // Calculate total
      const total = data.reduce((sum, item: any) => {
        return sum + (item.products.price * item.quantity);
      }, 0);

      return new Response(JSON.stringify({ items: data, total }), {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    // POST /api/cart - Add item to cart
    if (path === 'cart' && req.method === 'POST') {
      const { productId, quantity } = await req.json();

      if (!productId || !quantity || quantity < 1) {
        return new Response(
          JSON.stringify({ error: 'Invalid product ID or quantity' }),
          { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        );
      }

      // Check if product exists and has stock
      const { data: product, error: productError } = await supabase
        .from('products')
        .select('stock')
        .eq('id', productId)
        .maybeSingle();

      if (productError) throw productError;
      if (!product) {
        return new Response(
          JSON.stringify({ error: 'Product not found' }),
          { status: 404, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        );
      }

      if (product.stock < quantity) {
        return new Response(
          JSON.stringify({ error: 'Insufficient stock' }),
          { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        );
      }

      // Check if item already in cart
      const { data: existingItem } = await supabase
        .from('cart_items')
        .select('id, quantity')
        .eq('user_id', MOCK_USER_ID)
        .eq('product_id', productId)
        .maybeSingle();

      let result;
      if (existingItem) {
        // Update quantity
        const newQuantity = existingItem.quantity + quantity;
        if (product.stock < newQuantity) {
          return new Response(
            JSON.stringify({ error: 'Insufficient stock' }),
            { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
          );
        }

        const { data, error } = await supabase
          .from('cart_items')
          .update({ quantity: newQuantity, updated_at: new Date().toISOString() })
          .eq('id', existingItem.id)
          .select()
          .single();

        if (error) throw error;
        result = data;
      } else {
        // Insert new item
        const { data, error } = await supabase
          .from('cart_items')
          .insert({
            user_id: MOCK_USER_ID,
            product_id: productId,
            quantity,
          })
          .select()
          .single();

        if (error) throw error;
        result = data;
      }

      return new Response(JSON.stringify(result), {
        status: 201,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    // PUT /api/cart/:id - Update cart item quantity
    if (path.startsWith('cart/') && req.method === 'PUT') {
      const id = path.split('/')[1];
      const { quantity } = await req.json();

      if (!quantity || quantity < 1) {
        return new Response(
          JSON.stringify({ error: 'Invalid quantity' }),
          { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        );
      }

      // Get cart item and check stock
      const { data: cartItem } = await supabase
        .from('cart_items')
        .select('product_id')
        .eq('id', id)
        .eq('user_id', MOCK_USER_ID)
        .maybeSingle();

      if (!cartItem) {
        return new Response(
          JSON.stringify({ error: 'Cart item not found' }),
          { status: 404, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        );
      }

      const { data: product } = await supabase
        .from('products')
        .select('stock')
        .eq('id', cartItem.product_id)
        .single();

      if (product && product.stock < quantity) {
        return new Response(
          JSON.stringify({ error: 'Insufficient stock' }),
          { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        );
      }

      const { data, error } = await supabase
        .from('cart_items')
        .update({ quantity, updated_at: new Date().toISOString() })
        .eq('id', id)
        .eq('user_id', MOCK_USER_ID)
        .select()
        .single();

      if (error) throw error;

      return new Response(JSON.stringify(data), {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    // DELETE /api/cart/:id - Remove item from cart
    if (path.startsWith('cart/') && req.method === 'DELETE') {
      const id = path.split('/')[1];

      const { error } = await supabase
        .from('cart_items')
        .delete()
        .eq('id', id)
        .eq('user_id', MOCK_USER_ID);

      if (error) throw error;

      return new Response(JSON.stringify({ success: true }), {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    // POST /api/checkout - Process checkout
    if (path === 'checkout' && req.method === 'POST') {
      const { cartItems, customerName, customerEmail } = await req.json();

      if (!cartItems || cartItems.length === 0) {
        return new Response(
          JSON.stringify({ error: 'Cart is empty' }),
          { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        );
      }

      if (!customerName || !customerEmail) {
        return new Response(
          JSON.stringify({ error: 'Customer name and email are required' }),
          { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        );
      }

      // Calculate total
      const total = cartItems.reduce((sum: number, item: any) => {
        return sum + (item.products.price * item.quantity);
      }, 0);

      // Create checkout record
      const { data, error } = await supabase
        .from('checkout_history')
        .insert({
          user_id: MOCK_USER_ID,
          customer_name: customerName,
          customer_email: customerEmail,
          total_amount: total,
          items: cartItems,
        })
        .select()
        .single();

      if (error) throw error;

      // Clear cart
      await supabase
        .from('cart_items')
        .delete()
        .eq('user_id', MOCK_USER_ID);

      return new Response(
        JSON.stringify({
          id: data.id,
          total: data.total_amount,
          timestamp: data.created_at,
          customerName: data.customer_name,
          customerEmail: data.customer_email,
          items: cartItems,
        }),
        {
          status: 201,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        }
      );
    }

    return new Response(JSON.stringify({ error: 'Not found' }), {
      status: 404,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  } catch (error) {
    console.error('Error:', error);
    return new Response(
      JSON.stringify({ error: error.message || 'Internal server error' }),
      {
        status: 500,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      }
    );
  }
});