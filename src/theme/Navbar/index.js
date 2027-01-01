import React from 'react'
import Navbar from '@theme-original/Navbar'
import HagicodeAdBanner from '@site/src/components/HagicodeAdBanner'

export default function NavbarWrapper(props) {
  return (
    <>
      <Navbar {...props} />
      {/* Outside <nav class="navbar">: that is a fixed-height flex row, which squeezed the banner over the bar. */}
      <HagicodeAdBanner />
    </>
  )
}
