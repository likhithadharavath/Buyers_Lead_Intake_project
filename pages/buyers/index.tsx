import { useState, useEffect } from 'react';
import Link from 'next/link';
import { supabase } from '../lib/supabaseClient';

export default function Buyers() {
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [message, setMessage] = useState('');

  const [city, setCity] = useState('Chandigarh');
  const [propertyType, setPropertyType] = useState('Apartment');
  const [bhk, setBhk] = useState('1');
  const [purpose, setPurpose] = useState('Buy');
  const [budgetMin, setBudgetMin] = useState('');
  const [budgetMax, setBudgetMax] = useState('');
  const [timeline, setTimeline] = useState('0-3m');
  const [source, setSource] = useState('Website');
  const [notes, setNotes] = useState('');
  const [tags, setTags] = useState('');

  const [buyers, setBuyers] = useState<any[]>([]); // list of buyers

  // Fetch buyers list
  useEffect(() => {
    fetchBuyers();
  }, []);

  const fetchBuyers = async () => {
    const { data, error } = await supabase
      .from('buyers')
      .select('*')
      .order('id', { ascending: false });

    if (error) {
      console.error('Error fetching buyers:', error.message);
    } else {
      setBuyers(data || []);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    // --- Validation ---
    if (fullName.length < 2) {
      setMessage('Full Name must be at least 2 characters');
      return;
    }
    if (!/^\d{10,15}$/.test(phone)) {
      setMessage('Phone must be 10-15 digits');
      return;
    }
    if ((propertyType === 'Apartment' || propertyType === 'Villa') && bhk === '') {
      setMessage('BHK is required for Apartment or Villa');
      return;
    }
    if (budgetMin && budgetMax && Number(budgetMax) < Number(budgetMin)) {
      setMessage('Budget Max must be greater than or equal to Budget Min');
      return;
    }

    const tagsArray = tags.split(',').map(tag => tag.trim()).filter(tag => tag !== '');

    // --- Save to Supabase ---
    const { data, error } = await supabase
      .from('buyers')
      .insert([
        {
          fullName,
          phone,
          city,
          propertyType,
          bhk,
          purpose,
          budgetMin: budgetMin ? Number(budgetMin) : null,
          budgetMax: budgetMax ? Number(budgetMax) : null,
          timeline,
          source,
          notes,
          tags: tagsArray
        }
      ]);

    if (error) {
      console.error('Error inserting data:', error.message);
      setMessage('Something went wrong ❌');
    } else {
      setMessage('Lead Created ✅');
      fetchBuyers(); // refresh list after adding
    }

    // Reset form
    setFullName('');
    setPhone('');
    setBhk('1');
    setPurpose('Buy');
    setBudgetMin('');
    setBudgetMax('');
    setCity('Chandigarh');
    setPropertyType('Apartment');
    setTimeline('0-3m');
    setSource('Website');
    setNotes('');
    setTags('');
  };

  return (
    <div>
      <h1>Create Lead</h1>
      <form onSubmit={handleSubmit}>
        Full Name: <input type="text" value={fullName} onChange={e => setFullName(e.target.value)} /><br/>
        Phone: <input type="text" value={phone} onChange={e => setPhone(e.target.value)} /><br/>

        City:
        <select value={city} onChange={e => setCity(e.target.value)}>
          <option value="Chandigarh">Chandigarh</option>
          <option value="Mohali">Mohali</option>
          <option value="Zirakpur">Zirakpur</option>
          <option value="Panchkula">Panchkula</option>
          <option value="Other">Other</option>
        </select><br/>

        Property Type:
        <select value={propertyType} onChange={e => setPropertyType(e.target.value)}>
          <option value="Apartment">Apartment</option>
          <option value="Villa">Villa</option>
          <option value="Plot">Plot</option>
          <option value="Office">Office</option>
          <option value="Retail">Retail</option>
        </select><br/>

        {(propertyType === 'Apartment' || propertyType === 'Villa') && (
          <>
            BHK:
            <select value={bhk} onChange={e => setBhk(e.target.value)}>
              <option value="1">1</option>
              <option value="2">2</option>
              <option value="3">3</option>
              <option value="4">4</option>
              <option value="Studio">Studio</option>
            </select><br/>
          </>
        )}

        Purpose:
        <select value={purpose} onChange={e => setPurpose(e.target.value)}>
          <option value="Buy">Buy</option>
          <option value="Rent">Rent</option>
        </select><br/>

        Budget Min: <input type="number" value={budgetMin} onChange={e => setBudgetMin(e.target.value)} /><br/>
        Budget Max: <input type="number" value={budgetMax} onChange={e => setBudgetMax(e.target.value)} /><br/>

        Timeline:
        <select value={timeline} onChange={e => setTimeline(e.target.value)}>
          <option value="0-3m">0-3 months</option>
          <option value="3-6m">3-6 months</option>
          <option value=">6m">{'>6 months'}</option>
          <option value="Exploring">Exploring</option>
        </select><br/>

        Source:
        <select value={source} onChange={e => setSource(e.target.value)}>
          <option value="Website">Website</option>
          <option value="Referral">Referral</option>
          <option value="Walk-in">Walk-in</option>
          <option value="Call">Call</option>
          <option value="Other">Other</option>
        </select><br/>

        Notes: <textarea value={notes} onChange={e => setNotes(e.target.value)} maxLength={1000}></textarea><br/>

        Tags (comma separated): <input type="text" value={tags} onChange={e => setTags(e.target.value)} /><br/>

        <button type="submit">Submit</button>
      </form>

      <div>{message}</div>

      <h2>Leads List</h2>
      {buyers.length === 0 ? (
        <p>No leads yet</p>
      ) : (
        <ul>
          {buyers.map(buyer => (
            <li key={buyer.id}>
              {buyer.fullName} - {buyer.phone} - <Link href={`/buyers/${buyer.id}`}>View</Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
