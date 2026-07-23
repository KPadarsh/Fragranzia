import React from 'react'
import NavBar from '../client/Navbar'
import Footer from '../client/Footer'

const UserLayout = ({ children }) => {
  return (
    <>
      <NavBar />
      {children}
      <Footer/>
    </>
  )
}

export default UserLayout
