//Todo: Create a script to see catgories

import { db } from "@/db";
import { categories } from "@/db/schema";

// const categoryNames = [
//     "Cars and vehicles",
//     "Comedy",
//     "Education",
//     "Gaming",
//     "Entertainment",
//     "How-to and style",
//     "Music",
//     "News and politics",
//     "People and blogs",
//     "Film and animation",
//     "Pets and animals",
//     "Science and technolgy",
//     "Sports",
//     "Travel and events"
// ]

const categoryNames = [
    "film and animation"
]

async function main(){
    try {
        const values = categoryNames.map((name)=> ({
            name,
            description:`Videos related to ${name.toLowerCase()}`
        }));
    
        await db.insert(categories).values(values);
        console.log("categories  seeded Successfully.")
    } catch (error) {
        console.log("Error seeding categories",error);
        process.exit(1)
    }
}

main()