import React from 'react'
import { Button } from "@/components/ui/button"
import {Link} from 'react-router-dom'

function Hero() {
  return (
    <div className='text-center mt-16'>
      <h1 className='font-extrabold text-[50px]'>
        <span className='text-[#f56551]'>Discover Your Next Adventure</span>
      </h1>
      <Link to={'/create-trip'}>
       <Button className='mt-6'>Get started, It's Free</Button>
      </Link>
      
    </div>
  )
}

export default Hero
