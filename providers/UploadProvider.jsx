import { useCallback } from 'react';
import { UploadProvider, useAuth } from "react-admin-base";
import {resolveFileUrl} from '../config/api.mjs';

export default function UploadConfig({ children }) {
    const auth = useAuth() || [];
    const [ api, isLoggedIn ] = auth;
    const axios = api.tokenized;

    const uploader = useCallback(async function(name, blob, contentType, signal, progress) {
        try {
            if (!isLoggedIn) throw new Error('Please sign in to upload a file.');
            const data = await axios.put('/file/' + encodeURIComponent(name), blob, {
                headers: { 'Content-Type': contentType },
                onUploadProgress: function(progressEvent) {
                    if (progressEvent.total) progress(progressEvent.loaded / progressEvent.total);
                    },
                signal
            });

            return {...data.data, storage_file_id: data.data.id, access_url: resolveFileUrl(data.data.access_url)};
        } catch (e) {
            throw e;
        }
    }, [ axios, isLoggedIn ]);

    return <UploadProvider uploader={uploader} fields={['id', 'storage_file_id', 'name', 'size', 'access_url']}>
        { children }
    </UploadProvider>
}
