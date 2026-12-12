import type {Metadata} from 'next';import {Suspense} from 'react';
import {AuthForm} from '@/components/AuthForm';import {AuthShell} from '@/components/AuthShell';import {authConfigured} from '@/lib/auth';
export const metadata:Metadata={title:'Create your Veyra account',description:'Join the Veyra preview for early access to new releases. Free; your code never leaves your machine.',alternates:{canonical:'/register'},robots:{index:false,follow:true}};
export const dynamic='force-dynamic';
export default function Register(){return <AuthShell title="Join the preview." copy="Create your Veyra account. We never sell your data or upload your source code."><Suspense><AuthForm mode="register" configured={authConfigured()}/></Suspense></AuthShell>}
