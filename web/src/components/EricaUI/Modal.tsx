import '../../styles/modal.css'
import '../../styles/Form.css'
import { IoMdClose } from "react-icons/io";
// import sidebarLogo from "../../assets/sidebar-logo.png";
// import textlessLogo from "../../assets/textless-logo.png";
import type { ReactNode } from 'react';

interface ModalTab {
    dataTitle: string;
}

interface ModalChoice {
    dataTitle: string;
    displayTitle: string;
}

interface ModalProps {
    modalTitle: string;
    body: ReactNode;    
    footer?: ReactNode;
    onClose: () => void;
    modalId?: string;
    tabs?: ModalTab[];
    activeTab?: string;
    className?: string;
    onTabChange?: (tab: string) => void;
    choices?: ModalChoice[];
    activeChoice?: string;
    onChoiceChange?: (choice: string) => void;
}

function Modal({modalTitle, modalId, className, body, footer, onClose, tabs, activeTab, onTabChange, choices, onChoiceChange}: ModalProps) {

    return (
        <>
            <div className={`site-modal ${className}`} id={modalId}>
                <div className="modal-content">
                    <div className="modal-header">
                        <h3 className="site-heading" id="modal-title">
                            {/* <img src={textlessLogo} alt="Erica Logo" className="logo" /> */}
                            {modalTitle}
                        </h3>
                        <button className="site-btn primary outline close-modal" onClick={onClose}>
                            <IoMdClose />
                        </button>
                    </div>
                    {tabs &&
                        <div className="modal-tabs">
                            {tabs.map((tab, index) => (
                                <button
                                    key={index}
                                    onClick={() => onTabChange?.(tab.dataTitle)}
                                    className={`modal-tab ${activeTab === tab.dataTitle ? 'active' : ''}`}>
                                    {tab.dataTitle}
                                </button>
                            ))}
                        </div>
                    }
                    <div className="modal-body">
                        {body}
                    </div>
                    <div className="modal-footer">
                        {footer}
                        {choices &&
                            <select name="modal-choices" id="modal-choices" className="erica-select" onChange={(e) => onChoiceChange?.(e.target.value)}>
                                {choices.map((choice) => (
                                    <option value={choice.dataTitle}>
                                        {choice.displayTitle}
                                    </option>
                                ))}
                            </select>
                        }
                    </div>
                    <div className="modal-backdrop"></div>
                </div>
            </div>
                
        </>
    )
}

export default Modal;