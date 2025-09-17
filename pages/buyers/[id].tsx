import { useRouter } from 'next/router';
import { useEffect, useState } from 'react';
import { supabase } from '../lib/supabaseClient';

export default function BuyerDetail() {
  const router = useRouter();
  const { id } = router.query;

  const [buyer, setBuyer] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (id) {
      fetchBuyer();
    }
  }, [id]);

  const fetchBuyer = async () => {
    const { data, error } = await supabase
      .from('buyers')
      .select('*')
      .eq('id', id)
      .single();

    if (error) {
      console.error('Error fetching buyer:', error.message);
    } else {
      setBuyer(data);
    }
    setLoading(false);
  };

  if (loading) return <div>Loading...</div>;
  if (!buyer) return <div>No buyer found ❌</div>;

  return (
    <div style={{ padding: '20px' }}>
      <h1>Buyer Details</h1>
      <p><b>Full Name:</b> {buyer.fullName}</p>
      <p><b>Phone:</b> {buyer.phone}</p>
      <p><b>City:</b> {buyer.city}</p>
      <p><b>Property Type:</b> {buyer.propertyType}</p>
      <p><b>BHK:</b> {buyer.bhk}</p>
      <p><b>Purpose:</b> {buyer.purpose}</p>
      <p><b>Budget:</b> {buyer.budgetMin} - {buyer.budgetMax}</p>
      <p><b>Timeline:</b> {buyer.timeline}</p>
      <p><b>Source:</b> {buyer.source}</p>
      <p><b>Notes:</b> {buyer.notes}</p>
      <p><b>Tags:</b> {buyer.tags?.join(', ')}</p>

      <button onClick={() => router.push('/buyers')}>
        ⬅ Back to list
      </button>
    </div>
  );
}
