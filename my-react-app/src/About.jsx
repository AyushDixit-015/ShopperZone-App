import {useState} from 'react'

const About = () => {
    const [count, setCount] = useState(0)
    function setIncrement(){
        setCount(count+1)
    }
    return(
        <div>
            <h1 className="text-dark">About</h1>
            <button type='button' onClick={()=>setCount(count-1)}disabled={count===0}>-</button>
            <h3>{count}</h3>
            <button type='button' onClick={setIncrement}>+</button>
        </div>
    )
}
export default About