// public/js/dynamic-content.js

document.addEventListener('DOMContentLoaded', () => {
    const courseListContainer = document.getElementById('course-list');

    if (courseListContainer) {
        // Display skeleton loaders while fetching data
        const numberOfSkeletons = 3; // Show 3 skeleton cards
        for (let i = 0; i < numberOfSkeletons; i++) {
            const skeletonCard = `
                <div class="skeleton-card">
                    <div class="skeleton-image"></div>
                    <div class="skeleton-content">
                        <div class="skeleton-text medium"></div>
                        <div class="skeleton-text"></div>
                        <div class="skeleton-text short"></div>
                        <div class="skeleton-button"></div>
                    </div>
                </div>
            `;
            courseListContainer.innerHTML += skeletonCard;
        }

        fetch('/data/courses.json')
            .then(response => response.json())
            .then(courses => {
                // Clear skeleton loaders
                courseListContainer.innerHTML = '';

                courses.forEach(course => {
                    const courseCard = `
                        <div class="course-card">
                            <img src="${course.image}" alt="${course.title}" loading="lazy">
                            <div class="course-card-content">
                                <h3>${course.title}</h3>
                                <p>${course.description}</p>
                                <a href="${course.link}" class="btn btn-primary">Xem chi tiết</a>
                            </div>
                        </div>
                    `;
                    courseListContainer.innerHTML += courseCard;
                });
                // Re-create Lucide icons after dynamic content is loaded
                if (window.lucide) {
                    lucide.createIcons();
                }
            })
            .catch(error => {
                console.error('Error loading courses:', error);
                courseListContainer.innerHTML = '<p>Không thể tải khóa học. Vui lòng thử lại sau.</p>'; // Fallback error message
            });
    }
});
