import React from 'react'

export const Forms = ({ children }) => {
    return (
        <section className='max-w-4xl w-full mx-auto mt-24 md:mt-28 lg:mt-28 border border-neutral-400/40 m-4 p-6 shadow-lg shadow-[#1565c023] rounded-lg'>
            {children}
        </section>
    )
}
