import type { User, RegistroForm, LoginForm } from '../interfaces/user.interface.ts'

//simular el arreglo
//const users: User[] = []
const users: User[] = [
    {
        id:1,
        nombre:'Alejandro',
        apellido:'Gomez',
        username: 'alex',
        fNacimiento: '2002-10-01',
        correo: 'alex@gmail.com',
        numero: '9995343349',
        contraseña: '123456',
        rol: 'admin'
    },
        {
        id:2,
        nombre:'Pepe',
        apellido:'Garcia',
        username: 'Pepe',
        fNacimiento: '2002-11-01',
        correo: 'pepe@gmail.com',
        numero: '9995343348',
        contraseña: '123456',
        rol: 'usuario'
    },
]


export  const correoExiste = (correo: string): boolean => {
    return users.some((user) => user.correo.toLowerCase() === correo.trim().toLowerCase())
}

export const registroUser = ({
    nombre,
    apellido,
    username,
    fNacimiento,
    correo,
    numero,
    contraseña,
}: RegistroForm): User => {
    if(correoExiste(correo)){
        throw new Error('Ese correo ya esta registrado')
    }

    const newUser: User ={
        id: Date.now(),
        nombre: nombre.trim(),
        apellido: apellido.trim(),
        username: username.trim(),
        fNacimiento,
        correo: correo.trim(),
        numero: numero.trim(),
        contraseña,
        rol: 'usuario'
    }

    users.push(newUser)
    return newUser
}

//Buscar el usuario con ese correo y contraseña, si no existe x
export const loginUser = ({ correo, contraseña }: LoginForm): User => {
    const user = users.find(( u ) => u.correo.toLowerCase() === correo.trim().toLowerCase() && u.contraseña === contraseña)


    if(!user){
        throw new Error('Correo o contraseña incorrectos')
    }

    return user
}