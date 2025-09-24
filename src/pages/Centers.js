import React, { useEffect, useState } from 'react';
import axios from 'axios';
import Map from '../components/Map';

const Centers = () => {
  const [centers, setCenters] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    axios.get('/api/centers')
      .then(res => {
        const dataArray = res.data.data?.centers || [];
        setCenters(dataArray);
        setLoading(false);
      })
      .catch(err => {
        setError('Failed to load centers');
        setLoading(false);
        console.error(err);
      });
  }, []);

  if (loading) return <p>Loading centers...</p>;
  if (error) return <p className="text-red-600">{error}</p>;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <h1 className="text-3xl font-bold mb-6">Find Centers Nearby</h1>
      <Map centers={centers} />
    </div>
  );
};

export default Centers;
