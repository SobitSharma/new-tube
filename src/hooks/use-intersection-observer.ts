import { useEffect,useRef, useState } from "react";


// This module is resposible for triggering of loading more data when
// a user scrolls to the bottom
export const useIntersectionObserver = (options?:IntersectionObserverInit) => {
    const [isIntersecting, setIsInterSecting] = useState(false);
    const targetRef = useRef<HTMLDivElement>(null);

    useEffect(()=> {
        const observer = new IntersectionObserver(([entry])=> {
            setIsInterSecting(entry.isIntersecting)
        }, options);

        if(targetRef.current){
            observer.observe(targetRef.current);
        }

        return ()=> observer.disconnect();

    }, [options]);

    return {targetRef, isIntersecting};
}