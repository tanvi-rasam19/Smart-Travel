import React, { useState } from 'react';
import axios from 'axios';
import { SelectBudgetOptions, SelectTravelsList } from '../constants/options';
import { indiaDestinations } from '../constants/indianDestinations';
import { Button } from "@/components/ui/button";
import { toast } from 'sonner';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { FcGoogle } from "react-icons/fc";
import { useGoogleLogin } from '@react-oauth/google';

function CreateTrip() {
  const [formData, setFormData] = useState({});
  const [cityQuery, setCityQuery] = useState("");
  const [suggestions, setSuggestions] = useState([]);
  const [generatedTrip, setGeneratedTrip] = useState('');
  const [loading, setLoading] = useState(false);
  const [openDialog, setOpenDialog] = useState(false);

  // Handle form input changes
  const handleInputChange = (name, value) => {
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  // Autocomplete city suggestions
  const handleCityChange = (value) => {
    setCityQuery(value);
    handleInputChange('destination', value);

    if (value.length > 0) {
      const matches = [...new Set(
        indiaDestinations.filter(city =>
          city.toLowerCase().startsWith(value.toLowerCase())
        )
      )];
      setSuggestions(matches.slice(0, 10));
    } else {
      setSuggestions([]);
    }
  };

  const selectCity = (city) => {
    setCityQuery(city);
    handleInputChange('destination', city);
    setSuggestions([]);
  };

  // Google Login — store user info in localStorage
  const login = useGoogleLogin({
    // FIX: Add the scope to request user profile and email
    scope: 'profile email',
    onSuccess: async (tokenResponse) => {
      try {
        // Fetch user profile using access_token
        const res = await axios.get(
          `https://www.googleapis.com/oauth2/v1/userinfo?alt=json&access_token=${tokenResponse.access_token}`,
          {
            headers: {
              Authorization: `Bearer ${tokenResponse.access_token}`,
              Accept: 'application/json',
            },
          }
        );
        // FIX: Corrected variable name from 'resp' to 'res'
        localStorage.setItem('user', JSON.stringify(res.data));
        OnGenerateTrip();
        setOpenDialog(false);
        toast.success("Logged in successfully!");
      } catch (err) {
        console.error(err);
        toast.error("Failed to fetch user profile");
      }
    },
    onError: (error) => {
      console.log(error);
      toast.error("Login failed");
    },
  });

  // Generate Trip
  const OnGenerateTrip = async () => {
    const user = localStorage.getItem('user');

    if (!user) {
      setOpenDialog(true);
      return;
    }

    const { destination, noOfDays, budget, traveler } = formData;

    if (!destination || !noOfDays || !budget || !traveler) {
      toast("Please fill all details");
      return;
    }

    setLoading(true);
    toast("Generating your itinerary...");

    try {
      const response = await axios.post('http://localhost:3001/generate-itinerary', {
        destination,
        days: noOfDays,
        budget,
        travelGroup: traveler,
      });

      if (response.data.itinerary) {
        setGeneratedTrip(response.data.itinerary);
        toast.success("Trip generated!");
      } else {
        toast.error("No itinerary received.");
      }
    } catch (error) {
      console.error('Error:', error);
      toast.error("Failed to generate trip.");
    }

    setLoading(false);
  };

  return (
    <div className='sm:px-10 md:px-32 lg:px-56 xl:px-10 px-5 mt-10'>
      <h2 className='font-bold text-3xl'>Tell us your Travel preference</h2>
      <p className='mt-3 text-gray-500 text-xl'>
        Just provide some information to generate the trip for you
      </p>

      <div className='mt-10'>
        {/* Destination */}
        <div className='relative mb-6'>
          <h2 className='text-xl my-3 font-medium'>What is your destination choice</h2>
          <input
            placeholder="Enter destination (e.g., Tirupati, Guwahati)"
            type="text"
            className="border p-2 rounded w-full"
            value={cityQuery}
            onChange={(e) => handleCityChange(e.target.value)}
          />
          {suggestions.length > 0 && (
            <ul className="absolute bg-white border rounded w-full mt-1 max-h-40 overflow-y-auto z-10">
              {suggestions.map((city, idx) => (
                <li
                  key={idx}
                  className="p-2 hover:bg-gray-100 cursor-pointer"
                  onClick={() => selectCity(city)}
                >
                  {city}
                </li>
              ))}
            </ul>
          )}
        </div>

        {/* Number of Days */}
        <div className='mb-6'>
          <h2 className='text-xl my-3 font-medium'>How many days are you planning?</h2>
          <input
            placeholder="Ex. 4"
            type="number"
            min="1"
            max="30"
            className="border p-2 rounded w-full"
            onChange={(e) => handleInputChange('noOfDays', e.target.value)}
          />
        </div>

        {/* Budget */}
        <div className='mb-6'>
          <h2 className='text-xl my-3 font-medium'>What is your Budget</h2>
          <div className='grid grid-cols-3 gap-5'>
            {SelectBudgetOptions.map((item, index) => (
              <div
                key={index}
                onClick={() => handleInputChange('budget', item.title)}
                className={`p-4 border cursor-pointer rounded-lg hover:shadow-lg ${
                  formData?.budget === item.title ? 'shadow-lg border-black' : ''
                }`}
              >
                <h2>{item.icon}</h2>
                <h2>{item.title}</h2>
                <h2>{item.desc}</h2>
              </div>
            ))}
          </div>
        </div>

        {/* Traveler Group */}
        <div className='mb-6'>
          <h2 className='text-xl my-3 font-medium'>Who do you plan on travelling with?</h2>
          <div className='grid grid-cols-3 gap-5'>
            {SelectTravelsList.map((item, index) => (
              <div
                key={index}
                onClick={() => handleInputChange('traveler', item.people)}
                className={`p-4 border cursor-pointer rounded-lg hover:shadow-lg ${
                  formData?.traveler === item.people ? 'shadow-lg border-black' : ''
                }`}
              >
                <h2>{item.icon}</h2>
                <h2>{item.title}</h2>
                <h2>{item.desc}</h2>
              </div>
            ))}
          </div>
        </div>

        {/* Generate Button */}
        <Button onClick={OnGenerateTrip} className="mt-5">
          {loading ? "Generating..." : "Generate Trip"}
        </Button>

        {/* Itinerary Output */}
        {generatedTrip && (
          <div className="mt-10 p-4 border rounded bg-gray-100 whitespace-pre-wrap">
            <h2 className="text-xl font-semibold mb-2">Your Trip Plan:</h2>
            <p>{generatedTrip}</p>
          </div>
        )}
      </div>

      {/* Dialog for Sign In */}
      <Dialog open={openDialog} onOpenChange={setOpenDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Sign In to Continue</DialogTitle>
          </DialogHeader>
          <div className="flex flex-col items-center text-center mt-4">
            <img src="/logo.svg" alt="logo" className="w-16 h-16" />
            <h2 className='font-bold text-lg mt-7'>Sign In With Google</h2>
            <p>Sign in to the App with Google Authentication securely</p>
            <Button
              onClick={login}
              className="w-full mt-5 flex gap-4 items-center justify-center"
            >
              <FcGoogle className='h-7 w-7' />
              Sign In With Google
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}

export default CreateTrip;