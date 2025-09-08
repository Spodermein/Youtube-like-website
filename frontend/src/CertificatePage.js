// CertificatePage.js

import React, { useState, useEffect, useRef } from 'react';
import { useParams } from 'react-router-dom';
import html2pdf from 'html2pdf.js';
import Notification from './Notification'; // Assuming you have this for notifications

const CertificatePage = () => {
    const { id } = useParams(); // Certificate ID from the URL
    const [certificate, setCertificate] = useState(null);
    const [notification, setNotification] = useState('');
    const certificateRef = useRef();

    useEffect(() => {
        const fetchCertificate = async () => {
            try {
                // Replace IP address if needed
                // Old hardcoded endpoint (commented for reference)
                // const response = await fetch(`http://3.26.156.175:5051/api/certificates/${id}`);
                
                // New dynamic endpoint using environment variable
                const response = await fetch(`${process.env.REACT_APP_API_URL}/api/certificates/${id}`);
                
                const data = await response.json();

                setCertificate(data); // Save the certificate data to state
                console.log(data); // Log the fetched certificate data to the console

            } catch (err) {
                console.error('Error fetching certificate:', err);
                setNotification('Error fetching certificate.');
            }
        };

        fetchCertificate();
    }, [id]);

    // Handle PDF download
    const downloadPDF = () => {
        if (certificateRef.current) {
            html2pdf().from(certificateRef.current).save(`Certificate-${certificate.certificate_id}.pdf`);
        }
    };

    // Render a message if no certificate data is found
    if (!certificate) {
        return (
            <>
                <Notification message={notification} onClose={() => setNotification('')} />
                <p>Certificate not found.</p>
            </>
        );
    }


    return (
        <div style={{ textAlign: 'center', padding: '40px' }}>
            <div ref={certificateRef} style={styles.certificateBox}>
                <h1 style={styles.heading}>Certificate of Completion</h1>
                <p>This certifies that</p>
                <h2 style={{ margin: '10px 0' }}>{certificate.username}</h2>
                <p>has successfully completed the course</p>
                <h3 style={{ margin: '10px 0' }}>{certificate.title}</h3>
                <p>Issued on: {new Date(certificate.completed_at).toLocaleDateString()}</p>
            </div>
            <button onClick={downloadPDF} style={styles.button}>Download PDF</button>

            {/* Display Notification */}
            <Notification message={notification} onClose={() => setNotification('')} />
        </div>
    );
};

// Styles for certificate box
const styles = {
    certificateBox: {
        border: '2px solid #333',
        padding: '50px 30px',
        width: '80%',
        maxWidth: '600px',
        margin: 'auto',
        backgroundColor: '#fdfdfd',
        boxShadow: '0 0 10px rgba(0,0,0,0.1)',
        fontFamily: "'Times New Roman', Georgia, serif",
        lineHeight: '1.5',
        color: '#222',
        textAlign: 'center',
    },
    button: {
        marginTop: '20px',
        padding: '10px 20px',
        fontSize: '16px',
        cursor: 'pointer',
    },
    heading: {
        fontSize: '2.8em',
        marginBottom: '25px',
        lineHeight: '1.1',
        letterSpacing: '0.75px',
        fontWeight: '600',
        fontFamily: "'Times New Roman', Georgia, serif",
        textTransform: 'uppercase',
    },
};

export default CertificatePage;
