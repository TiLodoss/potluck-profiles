import type { ReactElement } from 'react';
import './styles/gift.scss';

export function Gift(): ReactElement {
    return <div className="gift">
        <div className="gift__bow">
            <div className="gift__bow-left"></div>
            <div className="gift__bow-right"></div>
            <div className="gift__bow-center"></div>
        </div>
        <div className="gift__box">
            <div className="gift__lid-shadow"></div>
        </div>
        <div className="gift__lid"></div>
        <div className="gift__star gift__star--1"></div>
        <div className="gift__star gift__star--2"></div>
        <div className="gift__star gift__star--3"></div>
        <div className="gift__star gift__star--4"></div>
        <div className="gift__star gift__star--5"></div>
    </div>;
}