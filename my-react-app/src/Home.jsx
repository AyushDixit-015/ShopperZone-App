import {useState} from 'react'

const Home = () =>{
const [message, setMessage] = useState("Hello Students");
function handleClick(){
    setMessage('Welcome to React Application')
}

function handleReset(){
    setMessage('Hello Student')
}
    return(
        <div>
            <h1 className='text-dark'>{message}</h1>
            <button type='button' onClick={handleClick}>Click Me</button>
            <button type='button' onClick={handleReset}>Reset</button>
        </div>
    )
}
export default Home