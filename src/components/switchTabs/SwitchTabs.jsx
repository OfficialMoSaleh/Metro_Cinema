import React, { useState } from "react";
import { useLanguage } from "../../context/LanguageContext";
import "./style.scss";

const SwitchTabs = ({ data, onTabChange }) => {
    const { isAr } = useLanguage();
    const [selectedTab, setSelectedTab] = useState(0);
    const [offset, setOffset] = useState(0);

    const activeTab = (tab, index) => {
        setOffset(index * 100);
        setTimeout(() => {
            setSelectedTab(index);
        }, 300);
        onTabChange(tab, index);
    };

    return (
        <div className="switchingTabs">
            <div className="tabItems">
                {data.map((tab, index) => (
                    <span
                        key={index}
                        className={`tabItem ${
                            selectedTab === index ? "active" : ""
                        }`}
                        onClick={() => activeTab(tab, index)}
                    >
                        {tab}
                    </span>
                ))}
                <span
                    className="movingBg"
                    style={isAr ? { right: `${selectedTab * 100}px`, left: "auto" } : { left: `${selectedTab * 100}px` }}
                />
            </div>
        </div>
    );
};

export default SwitchTabs;