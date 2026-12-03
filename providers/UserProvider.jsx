import React, { useContext } from 'react';
import {useAuth, useFetch} from "react-admin-base";

const UserContext = React.createContext(null);

export function useUser() {
    return useContext(UserContext);
}

export function UserProvider({ children }) {
    const auth = useAuth() || [];
    const [ api, is_logged_in ] = auth;
    const [user] = useFetch(is_logged_in && '/user/me');

    return <UserContext.Provider value={is_logged_in ? user : null}>
        {children}
    </UserContext.Provider>
}
