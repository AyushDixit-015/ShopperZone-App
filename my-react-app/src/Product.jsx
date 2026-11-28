import React from 'react'
import { useParams } from 'react-router-dom'

function product() {
    const {id}=useParams();
  return (
    <React.Fragment>
        <h1>Product ID is : {id}</h1>
    </React.Fragment>
  )
}

export default product