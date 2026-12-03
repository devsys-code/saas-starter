import { useEffect, useState } from 'react';
import axios from 'axios';

const App = () => {
  const [message, setMessage] = useState('');

  useEffect(() => {
    axios
      .get<{ message: string }>(import.meta.env.VITE_API_URL)
      .then(({ data }) => setMessage(data.message));
  }, []);

  return <span>{message}</span>;
};

export default App;
